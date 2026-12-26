/* scenes16.js: arena y nieve sueltas (Relax). La capa es un mapa de alturas que se empuja, se amontona y se desliza sin perder ni un grano */
'use strict';

/* manto: b es el suelo, s lo compacto (todavía sin tocar) y l lo suelto, que resbala hasta quedar en su pendiente natural */
class Manto {
  constructor(lx, lz, dx, pend = .66) {
    const nx = this.nx = Math.round(lx / dx) + 1, nz = this.nz = Math.round(lz / dx) + 1, n = nx * nz; this.dx = dx; this.lx = lx = (nx - 1) * dx; this.lz = lz = (nz - 1) * dx; this.x0 = -lx / 2; this.z0 = -lz / 2; this.m = pend; this.cx = 0; this.cz = 0;
    for (const k of ['b', 's', 'l']) this[k] = new Float32Array(n); this.c = new Float32Array(n * 3).fill(1); this.capa = null; this.mu = [];
    const v = this.v = new Float32Array(n * 10), x = this.x = new Uint32Array((nx - 1) * (nz - 1) * 6); for (let j = 0, p = 0; j < nz; j++) for (let i = 0; i < nx; i++, p++) { v[p * 10] = this.x0 + i * dx; v[p * 10 + 2] = this.z0 + j * dx; } let k = 0; for (let j = 0; j < nz - 1; j++) for (let i = 0; i < nx - 1; i++) { const p = j * nx + i, q = p + nx; if ((i + j) & 1) { x[k++] = p; x[k++] = q; x[k++] = p + 1; x[k++] = p + 1; x[k++] = q; x[k++] = q + 1; } else { x[k++] = p; x[k++] = q; x[k++] = q + 1; x[k++] = p; x[k++] = q + 1; x[k++] = p + 1; } }
  }
  ix(x) { return (x - this.x0) / this.dx; }
  iz(z) { return (z - this.z0) / this.dx; }
  alto(x, z) { const i = clamp(Math.round(this.ix(x)), 0, this.nx - 1), j = clamp(Math.round(this.iz(z)), 0, this.nz - 1), p = j * this.nx + i; return this.b[p] + this.s[p] + this.l[p]; }
  /* suelta a de material de color C (r, g, b) encima de la casilla p */
  pon(p, a, r, g, b) { const { l, c } = this, k = l[p] < .002 ? 1 : 1 - Math.exp(-a / .014), q = p * 3; l[p] += a; c[q] += (r - c[q]) * k; c[q + 1] += (g - c[q + 1]) * k; c[q + 2] += (b - c[q + 2]) * k; }
  /* montoncito redondo de volumen V y radio R */
  echa(x, z, R, V, C) { const { nx, nz, dx } = this, i0 = Math.max(0, Math.ceil(this.ix(x - R))), i1 = Math.min(nx - 1, Math.floor(this.ix(x + R))), j0 = Math.max(0, Math.ceil(this.iz(z - R))), j1 = Math.min(nz - 1, Math.floor(this.iz(z + R))); let w = 0; for (let k = 0; k < 2; k++) for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const X = (this.x0 + i * dx - x) / R, Z = (this.z0 + j * dx - z) / R, q = 1 - X * X - Z * Z; if (q <= 0) continue; if (!k) w += q; else this.pon(j * nx + i, V * q / w / dx / dx, C[0], C[1], C[2]); } }
  /* lo suelto que está más empinado de la cuenta resbala hacia el vecino. mu: tabiques [eje, casilla, desde, hasta] que no deja pasar */
  asienta(i0, i1, j0, j1, it = 1) {
    const { nx, nz, dx, b, s, l, c, mu, m } = this; i0 = Math.max(0, i0 | 0); j0 = Math.max(0, j0 | 0); i1 = Math.min(nx - 1, i1 | 0); j1 = Math.min(nz - 1, j1 | 0); const V = [[1, 0, 1], [0, 1, 1], [1, 1, 1.4142], [-1, 1, 1.4142]]; let mov = 0;
    while (it-- > 0) for (const [a, d, e] of V) { const T = m * dx * e, o = d * nx + a, k = e > 1 ? .22 : .34; for (let j = j0; j <= j1 - d; j++) for (let i = Math.max(i0, a < 0 ? i0 + 1 : i0); i <= (a > 0 ? i1 - 1 : i1); i++) {
      const p = j * nx + i, q = p + o; if (l[p] === 0 && l[q] === 0) continue; const D = b[p] + s[p] + l[p] - b[q] - s[q] - l[q]; let f, u, w; if (D > T) { u = p; w = q; f = (D - T) * k; } else if (D < -T) { u = q; w = p; f = (-D - T) * k; } else continue;
      if (f > l[u]) f = l[u]; if (f <= 0) continue; let no = false; for (const t of mu) { if (t[0]) { if (d && (j + .5 > t[1]) !== (j + d + .5 > t[1]) && i >= t[2] && i <= t[3]) no = true; } else if (a && (i + .5 > t[1]) !== (i + a + .5 > t[1]) && j >= t[2] && j <= t[3]) no = true; } if (no) continue;
      l[u] -= f; mov += f; this.pon(w, f, c[u * 3], c[u * 3 + 1], c[u * 3 + 2]); } }
    return mov * dx * dx;
  }
  /* una pala avanza de p0 a p1 (casillas, en x si eje = 0 o en z si eje = 1) entre las filas a0 y a1: deja todo a la altura L(fila) y se lleva lo demás
     por delante. cp: cuánto abulta lo compacto una vez suelto. Devuelve lo que lleva delante, por casilla de ancho */
  barre(eje, p0, p1, a0, a1, L, cp = 1) {
    const { nx, nz, b, s, l, c } = this, sg = p1 >= p0 ? 1 : -1, N = eje ? nz : nx, st = eje ? nx : 1, sa = eje ? 1 : nx, i0 = Math.round(p0) - sg * 2, i1 = Math.round(p1); a0 = Math.max(0, Math.round(a0)); a1 = Math.min((eje ? nx : nz) - 1, Math.round(a1)); let tot = 0;
    for (let a = a0; a <= a1; a++) { const y = L(a); let V = 0, r = 0, g = 0, B = 0; for (let i = i0; sg > 0 ? i <= i1 : i >= i1; i += sg) { if (i < 0 || i >= N) continue; const p = i * st + a * sa; let d = b[p] + s[p] + l[p] - y; if (d <= 0) continue; const f = Math.min(d, l[p]); if (f > 0) { l[p] -= f; V += f; r += c[p * 3] * f; g += c[p * 3 + 1] * f; B += c[p * 3 + 2] * f; d -= f; } if (d > 0 && s[p] > 0) { const e = Math.min(d, s[p]), k = this.capa ? this.capa(b[p] + s[p] - e * .5) : [c[p * 3], c[p * 3 + 1], c[p * 3 + 2]]; s[p] -= e; const w = e * cp; V += w; r += k[0] * w; g += k[1] * w; B += k[2] * w; } }
      if (V > 0) { r /= V; g /= V; B /= V; const W = [.34, .28, .20, .12, .06]; for (let k = 0; k < 5; k++) { const i = i1 + sg * (k + 1); if (i >= 0 && i < N) this.pon(i * st + a * sa, V * W[k], r, g, B); } tot += V; } }
    return tot / Math.max(1, a1 - a0 + 1);
  }
  color(x, z) { const p = clamp(Math.round(this.iz(z)), 0, this.nz - 1) * this.nx + clamp(Math.round(this.ix(x)), 0, this.nx - 1), q = p * 3; return this.capa && this.l[p] < .004 ? this.capa(this.b[p] + this.s[p] - .002) : [this.c[q], this.c[q + 1], this.c[q + 2]]; }
  /* una bola de radio r con el centro a la altura y aplasta lo que pisa y lo aparta en un cordón a los lados */
  surca(x, z, r, y) {
    const { nx, nz, dx, b, s, l, c } = this, e = r * 1.55, i0 = Math.max(0, Math.ceil(this.ix(x - e))), i1 = Math.min(nx - 1, Math.floor(this.ix(x + e))), j0 = Math.max(0, Math.ceil(this.iz(z - e))), j1 = Math.min(nz - 1, Math.floor(this.iz(z + e))); let V = 0, R = 0, G = 0, B = 0, W = 0, F = 1e-9; const flo = this.flo || 9;
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const X = this.x0 + i * dx - x, Z = this.z0 + j * dx - z, q = X * X + Z * Z, p = j * nx + i; if (q >= r * r) { if (b[p] >= 0 && q < e * e) W += (e - Math.sqrt(q)); continue; } let d = b[p] + s[p] + l[p] - (y - Math.sqrt(r * r - q)); if (d <= 0) continue; const f = Math.min(d, l[p]), o = p * 3; if (f > 0) { l[p] -= f; d -= f; V += f; F += f; R += c[o] * f; G += c[o + 1] * f; B += c[o + 2] * f; } if (d > 0 && s[p] > 0) { const e = Math.min(d, s[p]), k = this.capa ? this.capa(b[p] + s[p] - e * .5) : [c[o], c[o + 1], c[o + 2]]; const w = b[p] + s[p] - e * .5 > flo ? e * .12 : e; s[p] -= e; V += e; F += w; R += k[0] * w; G += k[1] * w; B += k[2] * w; } }
    if (V <= 0 || W <= 0) return 0; R /= F; G /= F; B /= F; for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const X = this.x0 + i * dx - x, Z = this.z0 + j * dx - z, q = X * X + Z * Z, p = j * nx + i; if (q >= r * r && q < e * e && b[p] >= 0) this.pon(p, V * (e - Math.sqrt(q)) / W, R, G, B); } return V * dx * dx;
  }
  /* malla del fotograma. Donde no queda nada se esconde bajo el suelo */
  malla(t3, k, h0 = .020) {
    const { nx, nz, dx, b, s, l, c, v } = this, H = this.H || (this.H = new Float32Array(nx * nz)), n = nx * nz, cap = !!this.capa; for (let p = 0; p < n; p++) { const e = s[p] + l[p]; H[p] = b[p] + (e < .006 ? -h0 : e - h0 * Math.exp(-e / .02)); }
    for (let j = 0, p = 0; j < nz; j++) for (let i = 0; i < nx; i++, p++) { const o = p * 10, X = (H[i ? p - 1 : p] - H[i < nx - 1 ? p + 1 : p]), Z = (H[j ? p - nx : p] - H[j < nz - 1 ? p + nx : p]), e = 1 / Math.sqrt(X * X + Z * Z + 4 * dx * dx), q = p * 3; v[o + 1] = H[p]; v[o + 3] = X * e; v[o + 4] = 2 * dx * e; v[o + 5] = Z * e; v[o + 6] = c[q]; v[o + 7] = c[q + 1]; v[o + 8] = c[q + 2]; v[o + 9] = cap ? Math.max(.001, clamp(l[p] / .012)) : 1; }
    return t3.viva(k, v, this.x);
  }
}
/* mesa: tablón con cantos redondos */
const tablon = (t3, x, y, z, a, h, b, rx = 0, c = '#d9ad78') => t3.pon(mallas(t3)[0], [{ x, y: y - h, z, s: [a, h, b], c: hex(c), o: [rx, 0, 0] }], { B: .07, mat: 'madera', r: .5, rel: .5 });
/* barra entre dos puntos */
const barra = (t3, a, b, r, k = { me: 1, r: .16 }, c = PLATA) => { const d = V3.sub(b, a), L = Math.hypot(...d), e = V3.cr([0, 1, 0], d), s = Math.hypot(...e), w = Math.acos(clamp(d[1] / L, -1, 1)), q = s < 1e-6 ? Q0 : qEje(e[0] / s, e[1] / s, e[2] / s, w); t3.pon(t3.malla('vast', () => Malla.torno([[0, 1], [.06, 1], [.06, -1], [0, -1]], 20)), [{ x: (a[0] + b[0]) / 2, y: (a[1] + b[1]) / 2, z: (a[2] + b[2]) / 2, q, s: [r / .06, L / 2, r / .06], c }], k); };
/* grumos: como las migas pero del material del bloque */
const grumos = (t3, G, k) => t3.lote(t3.malla('grumo', () => Malla.esfera(10, 7)), G, 0, G.n, 1, k);

/* ===== Quitanieves: una pala limpia la nieve fila a fila y va saliendo un mosaico con un dibujo ===== */
SCENES.quitanieves = class extends Calma {
  init() {
    const { R } = this; this.textura('nieve'); this.mt = 'nieve'; this.sx = 'N'; const v = this.v = this.o('v', () => 1), id = this.o('dib', () => R.pick(Object.keys(CUENTOS))), Q = this.Q = CUENTOS[id] || CUENTOS.flor; this.fondoDe([[1, 1, 1]]); this.ac = hex(R.pick(['#ff5a3c', '#ffb52e', '#2fb8a8', '#e8437a', '#3b7de0'])); this.rx = R.r(60);
    const LX = this.LX = 4.2, NC = 24, CA = this.CA = LX / NC, LZ = this.LZ = CA * 36, dx = .034, fu = this.fu = .60, D = this.De = .72, M = this.M = new Manto(LX + fu * 2, LZ + fu * 2, dx, .80); const { nx, nz } = M, n1 = [R.r(20), R.r(20)], ru = (x, z) => .5 + .25 * Math.sin(x * 1.7 + n1[0]) * Math.cos(z * 1.3 + n1[1]) + .15 * Math.sin(x * 3.9 + z * 2.3 + n1[1]) + .1 * Math.sin(z * 6.1 - x * 4.7);
    for (let j = 0, p = 0; j < nz; j++) for (let i = 0; i < nx; i++, p++) { const x = M.x0 + i * dx, z = M.z0 + j * dx, d = Math.min(LX / 2 - .03 - Math.abs(x), LZ / 2 - .03 - Math.abs(z)); if (d < 0) M.b[p] = -D; else M.s[p] = (.20 + .11 * ru(x, z)) * Math.pow(clamp(.35 + d / .34), .6); const t = ru(z, x) * .05; M.c[p * 3] = .84 + t; M.c[p * 3 + 1] = .90 + t; M.c[p * 3 + 2] = .98; }
    /* mosaico: el dibujo final de «Dibujo vivo» visto en 24 × 24 baldosas; cada una, del color que más pesa en ella, y lo oscuro (ojos, boca) pesa el doble, con cenefa arriba y abajo */
    const c = Object.assign(document.createElement('canvas'), { width: 240, height: 240 }), x = c.getContext('2d', { willReadFrequently: true }); x.translate(120, 120); x.scale(120, 120); Q.f(x, .97); const I = x.getImageData(0, 0, 240, 240).data, px = (i, j) => { const m = {}; let k0 = 0, w0 = 0; for (let b = 0; b < 10; b++) for (let a = 0; a < 10; a++) { const o = ((j * 10 + b) * 240 + i * 10 + a) * 4, k = (I[o] >> 4) << 8 | (I[o + 1] >> 4) << 4 | I[o + 2] >> 4, w = m[k] = m[k] || [0, 0, 0, 0], e = I[o] + I[o + 1] + I[o + 2] < 260 ? 2 : 1; w[0] += e; for (let q = 0; q < 3; q++) w[q + 1] += Math.pow(I[o + q] / 255, 2.2) * e; if (w[0] > w0) { w0 = w[0]; k0 = k; } } const w = m[k0]; return [w[1] / w[0], w[2] / w[0], w[3] / w[0]]; }, ce = hex(Q.rim), ce2 = mixL(ce, [1, 1, 1], .72), co = this.ac, tipo = R.i(0, 2); this.B = [];
    for (let j = 0; j < 36; j++) for (let i = 0; i < NC; i++) { const J = j < 6 ? j : j > 29 ? 35 - j : -1, col = J < 0 ? px(i, j - 6) : J === 0 || J === 5 ? ce : (tipo === 0 ? ((i >> 1) + ((J - 1) >> 1)) & 1 : tipo === 1 ? ((i + J) % 4 < 2) : ((i + Math.abs(J * 2 - 5) / 2 - .5) % 4 < 2)) ? co : ce2; this.B.push({ x: (i - 11.5) * CA, y: -.05, z: (j - 17.5) * CA, s: [CA / 2 - .006, .05, CA / 2 - .006], c: mul(col, .96), o: [i * 3.1, 0, j * 1.7] }); }
    /* pasadas: cada una empieza por el lado en que acabó la anterior */
    const NP = this.NP = 6; this.an = LZ / NP; let t = 1.0; this.P = []; const xe = LX / 2 + .42; for (let k = 0; k < NP; k++) { const T = lerp(2.25, 1.55, k / (NP - 1)) / v, s = k & 1 ? -1 : 1; this.P.push({ t0: t, t1: t + T, s, z: -LZ / 2 + (k + .5) * this.an, a: -s * xe, b: s * (LX / 2 + .12) }); t += T + .56 / v; }
    /* y una última a todo lo ancho, hacia la cámara, que se lleva lo que quedaba entre fila y fila */
    t += .35 / v; const U = this.U = { t0: t, t1: t + 2.5 / v, a: -LZ / 2 - .40, b: LZ / 2 + .10 }; this.fi = U.t1; this.k = 0; this.G = new Migas(900, R, (X, Z) => { const h = M.alto(X, Z); return Math.abs(X) < LX / 2 + fu && Math.abs(Z) < LZ / 2 + fu ? h : -D - .9; }); this.lle = 0;
  }
  /* pala en el instante t: [x, altura, z, giro, medio ancho] */
  pala(t) { const P = this.P, v = this.v, U = this.U, w0 = this.an / 2, w1 = this.LX / 2 + .01; if (t > U.t0) { const u = (t - U.t0) / (U.t1 - U.t0), f = (t - U.t1) * v; return [0, u < 1 ? 0 : 5.6 * easeIn(f / .9), u < 1 ? lerp(U.a, U.b, suave3(u, .2)) : U.b + .1 * easeOut(f / .3), -PI / 2, w1]; } if (t > P[P.length - 1].t1 + .22 / v) return [0, 4.6 * (1 - easeOut(1 - (U.t0 - .06 - t) * v / .55)), U.a, -PI / 2, w1]; return [...this.fila(t), w0]; }
  fila(t) { const P = this.P, v = this.v; let k = 0; while (k < P.length - 1 && t > P[k + 1].t0 - .56 / v) k++; const p = P[k], q = P[k - 1]; if (t >= p.t0) { const u = (t - p.t0) / (p.t1 - p.t0); if (u <= 1) return [lerp(p.a, p.b, suave3(u, .18)), 0, p.z, p.s > 0 ? 0 : PI]; const f = (t - p.t1) * v; return [p.b + p.s * .1 * easeOut(f / .3), k === P.length - 1 ? 5.5 * easeIn(f / .22) : 0, p.z, p.s > 0 ? 0 : PI]; }
    const u = clamp(1 - (p.t0 - t) * v / .56); if (!q) return [p.a, 5 * (1 - easeOut(t / (p.t0 - .1))), p.z, 0]; const w = smooth(.12, .88, u); return [lerp(q.b + q.s * .1, p.a, w), .85 * Math.sin(PI * clamp(u * 1.05)), lerp(q.z, p.z, w), q.s > 0 ? PI * w : PI * (1 - w)]; }
  update(dt) {
    const { M, G, R, LX, LZ, an } = this, t = this.t, P = this.P[this.k]; this.heat = this.k / 8; let mov = 0;
    if (P && t > P.t0) {
      const x = this.pala(t)[0], x1 = this.pala(t - dt)[0], w = an / 2 + .015, j0 = M.iz(P.z - w), j1 = M.iz(P.z + w), i = M.ix(x), v = Math.abs(x - x1) / dt, en = Math.abs(x) < LX / 2 + .1; let V = 0; M.mu = [[1, Math.round(j0) + .0, Math.min(i, i + P.s * 34), Math.max(i, i + P.s * 34)], [1, Math.round(j1) + 1, Math.min(i, i + P.s * 34), Math.max(i, i + P.s * 34)], [0, Math.round(i) + (P.s > 0 ? 1 : 0), j0, j1]];
      if (en) { V = M.barre(0, M.ix(x1), i, j0, j1, () => .001, .46); this.lle += (V - this.lle) * Math.min(1, dt * 20); if (V > 0) { this.cama('roce', clamp(.30 + .55 * v / 2.4, 0, .95), 2, clamp(x / 3, -.6, .6), .98); this.mg = (this.mg || 0) + dt * v * 20; while (this.mg > 1) { this.mg--; const z = P.z + R.r(-w, w); G.echa(x + P.s * R.r(.1, .5), M.alto(x + P.s * .15, z) + .03, z, P.s * R.r(.1, .7), R.r(.1, .7), R.r(-.2, .2), R.r(.010, .026), [.90, .95, 1]); } } }
      M.asienta(P.s > 0 ? i - 3 : i - 42, P.s > 0 ? i + 42 : i + 3, j0 - 8, j1 + 8, 5); this.peina(i - P.s * 3, -P.s, j0); this.peina(i - P.s * 3, -P.s, j1); this.recoge(x, P.z, P.s * .10, w);
      const X = P.s > 0 ? x + .35 : -x + .35; if (X > LX / 2 && !P.c) { P.c = 1; this.so('derrumbe', .80, P.s * .5, .94 + .1 * R.n(), 0, .14); } if (X > LX / 2 && x * P.s < LX / 2 + .1) { this.mh = (this.mh || 0) + dt * 90; while (this.mh > 1) { this.mh--; const z = P.z + R.r(-w, w); G.echa(P.s * (LX / 2 + R.r(.0, .12)), R.r(-.05, .35), z, P.s * R.r(.1, .5), R.r(-.4, .2), R.r(-.2, .2), R.r(.02, .055), [.90, .95, 1]); } }
      if (t > P.t1) { this.k++; M.mu = []; }
    }
    /* la pala se posa: al empezar cada pasada y antes de la última */
    const U = this.U; { const q = this.P[this.k], h = q ? this.avisa(q, q.t0 - (this.k ? .03 / this.v : .1), .09) : this.avisa(U, U.t0 - .06, .09); if (h) this.so('pof', q ? .45 : .55, q ? q.s * -.5 : 0, q ? .85 : .74, 0, h); }
    if (t > U.t0 && t < U.t1 + dt) {
      const z = this.pala(t)[2], z1 = this.pala(t - dt)[2], v = (z - z1) / dt, a0 = M.ix(-LX / 2 + .01), a1 = M.ix(LX / 2 - .01), j = M.iz(z); M.mu = [[1, Math.round(j) + 1, a0, a1]]; const V = z < LZ / 2 + .1 ? M.barre(1, M.iz(z1), j, a0, a1, () => .001, 1) : 0; if (V > 0) { this.cama('roce', clamp(.34 + .55 * v / 3, 0, .95), 2, 0, .92); this.mg = (this.mg || 0) + dt * v * 26; while (this.mg > 1) { this.mg--; const x = R.r(-LX / 2, LX / 2); G.echa(x, M.alto(x, z + .15) + .03, z + R.r(.1, .4), R.r(-.2, .2), R.r(.1, .7), R.r(.1, .8), R.r(.010, .026), [.90, .95, 1]); } }
      M.asienta(0, M.nx, j - 3, j + 34, 3); this.recoge(0, z, .10, LX / 2, 1); if (z > LZ / 2 - .35 && !U.c) { U.c = 1; this.so('derrumbe', .85, 0, .98, 0, .14); }
    } else if (t > U.t1) M.mu = [];
    /* la que ha caído a los cajones sigue asentándose */
    this.fr = (this.fr || 0) + 1; const { nx, nz } = M, bo = Math.ceil(.68 / M.dx); M.asienta((this.fr & 1) ? 0 : nx - bo, (this.fr & 1) ? bo : nx, 0, nz); if (!(this.fr & 3)) { M.asienta(0, nx, 0, bo); M.asienta(0, nx, nz - bo, nz); }
    G.paso(dt); if (t > this.fi + 1.3) this.acaba(1.4);
  }
  /* el cordón que queda a los lados de la pala no va a golpes: se empareja a lo largo */
  peina(i, s, j) { const { nx, l } = this.M; for (let k = Math.round(j) - 9; k <= Math.round(j) + 9; k++) for (let n = 0; n < 16; n++) { const q = Math.round(i) + s * n, p = k * nx + q; if (q < 22 || q > nx - 23 || l[p - 1] + l[p] + l[p + 1] <= 0) continue; l[p] = l[p] * .5 + (l[p - 1] + l[p + 1]) * .25; } }
  /* las migas que pilla la pala van delante de ella y acaban en el cajón */
  recoge(x, z, e, w, eje = 0) { const G = this.G; for (let i = 0; i < G.n; i++) { if (G.y[i] < -.05) continue; if (eje ? G.z[i] < z + e && G.z[i] > z - .5 : Math.abs(G.z[i] - z) < w && (e > 0 ? G.x[i] < x + e && G.x[i] > x - .5 : G.x[i] > x + e && G.x[i] < x + .5)) { if (eje) { G.z[i] = z + e; } else G.x[i] = x + e; G.q[i] = 0; G.y[i] = Math.max(G.y[i], .02); } } }
  render(g) {
    const t3 = Tres.de(g), t = this.td(g), { LX, LZ, De, fu } = this, z1 = smooth(0, 2.2, t - this.fi), a = .10 * Math.sin(t * .23) * (1 - z1), H = lerp(16.4, 18.2, z1), Z = lerp(10.6, 5.6, z1); this.cam(g); const [cj, c1] = mallas(t3);
    t3.empieza({ ...this.F0, ojo: [Math.sin(a) * Z, H, Math.cos(a) * Z], centro: [0, -.2, lerp(-.25, -.35, z1)], campo: 29, R: 5.2, C: [0, .1, 0], luz: [.70, .58, -.34], ao: 1.0, blando: .9 }); mesaFondo(t3, this.F0, -De - .06);
    const niv = this.mate({ mat: 'arena', A: [0, 0, 0, 30] }); t3.pon(this.M.malla(t3, 'nieve'), [{ c: [1, 1, 1] }], niv); grumos(t3, this.G, niv);
    t3.pon(cj, [{ y: -De / 2 - .055, s: [LX / 2 + .02, De / 2 - .05, LZ / 2 + .02], c: hex('#d8d2ca'), o: [this.rx, 0, 0] }], { B: .03, mat: 'terrazo', r: .5, A: [0, 0, 0, 4], C2: hex('#a9a29a'), C3: hex('#7f8a90') }); t3.pon(cj, this.B, { B: .012, r: .24, mat: 'liso' });
    /* cajones que recogen la nieve alrededor */
    const bx = LX / 2 + fu + .05, bz = LZ / 2 + fu + .05, hc = De / 2 - .05; t3.pon(cj, [...[-1, 1].map(k => ({ x: k * bx, y: -De + hc, s: [.06, hc, bz + .06], c: BLANCO })), ...[-1, 1].map(k => ({ z: k * bz, y: -De + hc, s: [bx, hc, .06], c: BLANCO })), { y: -De - .03, s: [bx, .03, bz], c: mul(BLANCO, .92) }], { B: .025, r: .35 });
    /* pala: chapa curva con aletas, canto de goma y mástil */
    const [x, y, z, gi, w] = this.pala(t); if (y < 5.4) { const q = qEje(0, 1, 0, -gi), r = (X, Y, Zz) => { const o = qRot(q, [X, Y, Zz]); return { x: x + o[0], y: y + o[1], z: z + o[2], q }; }, am = { B: .02, r: .28 };
      t3.pon(t3.malla('pala', () => { const P = []; for (let i = 0; i <= 10; i++) { const u = i / 10; P.push([-.16 * Math.sin(u * PI) + .02 + .10 * u * u, u * .66]); } for (let i = 10; i >= 0; i--) { const u = i / 10; P.push([-.16 * Math.sin(u * PI) - .03 + .10 * u * u, u * .66]); } return Malla.tiraZ(P, 11); }), [{ ...r(0, .01, 0), s: [1, 1, w], c: this.ac }], { r: .26 });
      t3.pon(cj, [-1, 1].map(k => ({ ...r(.20, .24, k * (w - .012)), s: [.26 * (w > 1 ? .7 : 1), .22, .014], c: this.ac })), am); t3.pon(cj, [{ ...r(-.005, .025, 0), s: [.03, .025, w], c: NEGRO }, { ...r(-.17, .36, 0), s: [.05, .05, w * .8], c: PLATA }], { B: .015, r: .4 });
      const p = (X, Y, Zz) => { const o = r(X, Y, Zz); return [o.x, o.y, o.z]; }, al = 0; if (w > 1) for (const k of [-1, 1]) { barra(t3, p(-.17, .36, k * w * .5), p(-1.15, 1.75, k * w * .42), .038, { r: .35 }, hex('#caa46f')); barra(t3, p(-1.15, 1.75, k * w * .42 - .17), p(-1.15, 1.75, k * w * .42 + .17), .045, { r: .4 }, NEGRO); } else { barra(t3, p(-.17, .36, .0), p(-1.15, 1.75, 0), .038, { r: .35 }, hex('#caa46f')); barra(t3, p(-.17, .36, w * .62), p(-.62, 1.0, 0), .022); barra(t3, p(-.17, .36, -w * .62), p(-.62, 1.0, 0), .022); barra(t3, p(-1.15, 1.75, -.17), p(-1.15, 1.75, .17), .045, { r: .4 }, NEGRO); } }
    t3.acaba(); const N = this.NP, p0 = this.P[this.k], U = this.U, li = p0 ? (this.k + clamp((t - p0.t0) / (p0.t1 - p0.t0))) / N * .9 : .9 + .1 * clamp((t - U.t0) / (U.t1 - U.t0)); this.letrero(g, Math.round(li * 100) + '%', -610, 112);
  }
};

/* ===== Jardín de arena: bolas de acero que ruedan por una bandeja redonda y van dejando surcos con el color de debajo ===== */
const SURCOS = {
  /* todas empiezan en el borde (r = 1) menos la espiral, que sale del centro. u de 0 a 1 → [x, z] */
  base: { lisa: (n, V) => u => { const a = u * TAU * V, r = .05 + .95 * u; return [r * Math.cos(a), r * Math.sin(a)]; }, ondas: (n, V, k) => u => { const a = u * TAU * V, r = (.05 + .89 * u) * (1 + .065 * Math.sin(a * k) * smooth(.06, .3, u)); return [r * Math.cos(a), r * Math.sin(a)]; }, rombo: (n, V, k) => u => { const a = u * TAU * V, r = (.05 + .95 * u) * lerp(1, Math.cos(PI / k) / Math.cos(mod(a - u * 1.6, TAU / k) - PI / k), .82 * smooth(.02, .2, u)); return [r * Math.cos(a), r * Math.sin(a)]; } },
  figura: { petalos: (n, k) => u => { const a = u * TAU / n * 1; return [.5 * Math.cos(a) + .5 * Math.cos(a * (1 - k)), .5 * Math.sin(a) + .5 * Math.sin(a * (1 - k))]; }, estrella: (n, k) => u => { const a = u * TAU / n, p = .38; return [(1 - p) * Math.cos(a) + p * Math.cos(a * (1 - k)), (1 - p) * Math.sin(a) + p * Math.sin(a * (1 - k))]; }, elipses: (n, k) => u => { const b = u * TAU * k / n, g = b / k, x = Math.cos(b), z = .42 * Math.sin(b); return [x * Math.cos(g) - z * Math.sin(g), x * Math.sin(g) + z * Math.cos(g)]; }, lazos: (n, k) => u => { const a = u * TAU / n, p = .27; return [(1 - p) * Math.cos(a) + p * Math.cos(a * (1 + k)), (1 - p) * Math.sin(a) + p * Math.sin(a * (1 + k))]; } },
};
SCENES.zen = class extends Calma {
  init() {
    this.textura('arena arena arena nieve'); const { R } = this, v = this.v = this.o('v', () => 1), C = this.C = this.tinta(2), cl = R.pick(this.sx ? [['#fbfdff']] : [['#f7f0e2'], ['#fbf6ee'], ['#f3e6d0'], ['#ffffff']]).map(hex)[0]; this.fondoDe(C, .42); this.cl = cl;
    const RB = this.RB = 2.5, dx = .034, H = this.H = .34, M = this.M = new Manto(RB * 2 + .2, RB * 2 + .2, dx, 1.05), { nx, nz } = M, NL = this.NL = 12, q = this.Q = []; /* debajo de la capa clara, los colores más vivos de la paleta, el más oscuro en el fondo */
    const vi = c => Math.max(...c) - Math.min(...c), lu = c => c[0] * .3 + c[1] * .6 + c[2] * .1, D = C.filter(c => vi(c) > .30).sort((a, b) => lu(b) - lu(a)); if (!D.length) D.push(hex(R.pick(['#2f8fd8', '#ff5d8f', '#22b3a6', '#7d5be0']))); while (D.length > 4) D.splice(R.i(0, D.length - 1), 1); for (let i = 0; i < NL; i++) q.push(i > 9 ? cl : D[Math.min(D.length - 1, Math.floor((9.8 - i) / 7 * D.length))]); M.flo = H * 10 / NL;
    M.capa = y => q[clamp(Math.floor(y / H * NL), 0, NL - 1)]; const f = [R.r(20), R.r(20)]; for (let j = 0, p = 0; j < nz; j++) for (let i = 0; i < nx; i++, p++) { const x = M.x0 + i * dx, z = M.z0 + j * dx; if (Math.hypot(x, z) > RB + .06) M.b[p] = -.6; else M.s[p] = H - .012 + .010 * Math.sin(x * 2.1 + f[0]) * Math.sin(z * 1.8 + f[1]); }
    /* recorrido: primero una espiral que llena la bandeja y, sin levantar las bolas, una figura encima */
    const n = this.nb = R.pick([2, 2, 3]), rb = this.rb = [0, 0, .165, .155][n], Rm = this.Rm = RB - rb * 1.35, paso = rb * 2.25, V = Math.round(Rm / paso / n) + .5 * R.i(0, 1), kb = R.pick(['lisa', 'ondas', 'ondas', 'rombo']), kn = R.i(5, 9), A = SURCOS.base[kb](n, V, kb === 'rombo' ? R.i(3, 6) : kn), g0 = R.r(TAU), kf = this.o('fig', () => R.pick(Object.keys(SURCOS.figura))), k = n * R.i(n > 2 ? 2 : 3, n > 2 ? 4 : 5) + (R.chance(.35) ? 1 : 0), F = (SURCOS.figura[kf] || SURCOS.figura.petalos)(k % n ? 1 : n, k);
    const mide = (f, g) => { const N = 3600, P = new Float32Array(N * 3 + 3); let L = 0, a = null; for (let i = 0; i <= N; i++) { const [x, z] = f(i / N), X = (x * Math.cos(g) - z * Math.sin(g)) * Rm, Z = (x * Math.sin(g) + z * Math.cos(g)) * Rm; if (a) L += Math.hypot(X - a[0], Z - a[1]); a = [X, Z]; P[i * 3] = X; P[i * 3 + 1] = Z; P[i * 3 + 2] = L; } return { P, L, N, f: a }; }, B1 = mide(A, g0), g1 = Math.atan2(B1.f[1], B1.f[0]), B2 = mide(F, g1), un = Math.hypot(B1.f[0] - Math.cos(g1) * Rm, B1.f[1] - Math.sin(g1) * Rm);
    const T1 = clamp(B1.L / 3.2, 6.5, 12) / v, T2 = clamp(B2.L / 3.5, 7, 13) / v; this.F = [{ ...B1, t0: 1.15, t1: 1.15 + T1 }, { ...B2, t0: 1.15 + T1 + .30, t1: 1.45 + T1 + T2 }]; this.un = un; this.fi = this.F[1].t1; this.yb = H * .30 + rb; this.pr = null; this.G = new Migas(500, R, (x, z) => M.alto(x, z)); this.k = 0;
  }
  /* sitio de la primera bola; las demás van giradas a partes iguales */
  sitio(t) { const F = this.F, e = t < F[1].t0 - .30 ? F[0] : t < F[1].t0 ? null : F[1]; if (!e) { const a = F[0].N * 3, u = smooth(0, 1, (t - F[0].t1) / .30); return [lerp(F[0].P[a], F[1].P[0], u), lerp(F[0].P[a + 1], F[1].P[1], u)]; } const s = suave3((t - e.t0) / (e.t1 - e.t0), .06) * e.L, P = e.P; let a = 0, b = e.N; while (b - a > 1) { const m = (a + b) >> 1; if (P[m * 3 + 2] > s) b = m; else a = m; } const u = clamp((s - P[a * 3 + 2]) / Math.max(1e-6, P[b * 3 + 2] - P[a * 3 + 2])); return [lerp(P[a * 3], P[b * 3], u), lerp(P[a * 3 + 1], P[b * 3 + 1], u)]; }
  bolas(t) { const [x, z] = this.sitio(t), n = this.nb, y0 = 5.6, tc = .98, y = t < tc ? this.yb + y0 * (1 - t / tc * t / tc) : t > this.fi + .35 ? this.yb + 6.4 * easeIn((t - this.fi - .35) / 1.1) : this.yb; return [...Array(n)].map((_, i) => { const a = TAU * i / n, c = Math.cos(a), s = Math.sin(a); return [x * c - z * s, y, x * s + z * c]; }); }
  update(dt) {
    const { M, G, R, rb } = this, t = this.t, B = this.bolas(t); this.heat = Math.min(1, t / this.fi) * .5; { const h = this.avisa('ca', .98, .09); if (h) this.so('pof', .85, 0, .72, 0, h); } if (!this.ca && t > .97) { this.ca = 1; for (const b of B) for (let i = 0; i < 26; i++) { const a = R.r(TAU); G.echa(b[0] + Math.cos(a) * rb * .8, this.H + .02, b[2] + Math.sin(a) * rb * .8, Math.cos(a) * R.r(.3, 1), R.r(.4, 1.5), Math.sin(a) * R.r(.3, 1), R.r(.005, .010), this.cl); } }
    if (t > .97 && t < this.fi + .35) { const p = this.pr; let v = 0; B.forEach((b, i) => { const a = p ? p[i] : b, d = Math.hypot(b[0] - a[0], b[2] - a[2]), n = Math.max(1, Math.ceil(d / (M.dx * .9))); v = Math.max(v, d / dt); for (let k = 1; k <= n; k++) M.surca(lerp(a[0], b[0], k / n), lerp(a[2], b[2], k / n), rb, this.yb); const w = (rb * 2.1) / M.dx, I = M.ix(b[0]), J = M.iz(b[2]); M.asienta(I - w, I + w, J - w, J + w, 2); }); this.pr = B; if (v > .05) { let px = 0; for (const b of B) px += b[0]; this.cama('rueda', clamp(.26 + .74 * v / 3.7, 0, 1.1), 2, clamp(B[0][0] / 3.2, -.7, .7), .92 + .10 * clamp(v / 4)); }
      this.mg = (this.mg || 0) + dt * v * 5; while (this.mg > 1) { this.mg--; const i = R.i(0, B.length - 1), b = B[i], a = R.r(TAU), c = M.color(b[0] + Math.cos(a) * rb * 1.2, b[2] + Math.sin(a) * rb * 1.2); G.echa(b[0] + Math.cos(a) * rb * .95, this.H + .04, b[2] + Math.sin(a) * rb * .95, Math.cos(a) * R.r(.1, .5), R.r(.1, .6), Math.sin(a) * R.r(.1, .5), R.r(.004, .009), c); } }
    G.paso(dt); if (t > this.fi + 1.3) this.acaba(1.5);
  }
  render(g) {
    const t3 = Tres.de(g), t = this.td(g), { RB, H } = this, z1 = smooth(-.5, 2.4, t - this.fi), a = .35 * Math.sin(t * .11 + .4) * (1 - z1), Y = lerp(15.2, 17.4, z1), Z = lerp(8.4, 3.2, z1); this.cam(g);
    t3.empieza({ ...this.F0, ojo: [Math.sin(a) * Z, Y, Math.cos(a) * Z], centro: [0, .1, lerp(.1, 0, z1)], campo: 27, R: 4.2, C: [0, .2, 0], luz: [.78, .50, -.38], ao: 1.05, blando: .7 }); mesaFondo(t3, this.F0, -.34);
    t3.pon(t3.malla('aro16', () => Malla.torno([[RB, .05], [RB, .46], [RB + .05, .52, 1], [RB + .24, .52], [RB + .30, .46], [RB + .30, -.34]], 128)), [{ c: hex('#d9ad78'), o: [this.S0 || 3, 0, 0] }], { mat: 'madera', r: .42, rel: .5 });
    t3.pon(this.M.malla(t3, 'zen'), [{ c: [1, 1, 1] }], this.mate({ mat: 'arena', A: [this.NL, 1 / H, 0, 30], tm: capasTex(t3, 'zen', this.Q) })); grumos(t3, this.G, this.mate({ mat: 'arena', A: [0, 0, 0, 30] }));
    t3.pon(t3.malla('bola16', () => Malla.esfera(56, 36)), this.bolas(t).filter(b => b[1] < 6).map(b => ({ x: b[0], y: b[1], z: b[2], s: this.rb, c: hex('#e6eaee') })), { me: 1, r: .07 }); t3.acaba();
  }
};

/* bandeja con el bloque en medio y un foso alrededor donde cae lo que se quita */
const foso = (t3, LX, LZ, De, fu, o) => { const [cj] = mallas(t3), bx = LX / 2 + fu + .05, bz = LZ / 2 + fu + .05, hc = De / 2 - .05; t3.pon(cj, [...[-1, 1].map(k => ({ x: k * bx, y: -De + hc, s: [.06, hc, bz + .06], c: BLANCO })), ...[-1, 1].map(k => ({ z: k * bz, y: -De + hc, s: [bx, hc, .06], c: BLANCO })), { y: -De - .03, s: [bx, .03, bz], c: mul(BLANCO, .92) }], { B: .025, r: .35 }); };

/* ===== Peine de arena: una rasqueta y un peine van levantando un bloque de capas y dejan rayas, olas y pirámides de colores ===== */
SCENES.peine = class extends Calma {
  init() {
    this.textura('arena arena arena tiza'); const { R } = this, v = this.v = this.o('v', () => 1); let C = this.tinta(4); if (R.chance(.5)) C = C.slice().reverse(); this.fondoDe(C, .5); this.ac = R.pick(C.filter(c => Math.max(...c) - Math.min(...c) > .3)) || C[0]; this.rx = R.r(60);
    const LX = this.LX = 3.7, LZ = this.LZ = 5.7, fu = this.fu = .86, D = this.De = .80, dx = .034, NL = this.NL = 7, e = this.e = .078, M = this.M = new Manto(LX + fu * 2, LZ + fu * 2, dx, .74), { nx, nz } = M, q = this.Q = [...Array(NL)].map((_, i) => C[(NL - 1 - i) % C.length]); this.H = NL * e; M.capa = y => q[clamp(Math.floor(y / e), 0, NL - 1)];
    for (let j = 0, p = 0; j < nz; j++) for (let i = 0; i < nx; i++, p++) { const x = M.x0 + i * dx, z = M.z0 + j * dx; if (Math.abs(x) > LX / 2 || Math.abs(z) > LZ / 2) M.b[p] = -D; else M.s[p] = this.H - .02; }
    /* pasadas: y0, nivel de las crestas en capas; d, lo que muerde el diente; n, dientes a lo ancho; am y fr, el vaivén de las olas */
    const n1 = R.i(6, 8), n2 = R.i(9, 11), n3 = R.i(8, 10), ola = () => R.chance(.6) ? { am: R.r(.12, .24), fr: R.i(2, 4) * TAU / LZ } : { am: 0, fr: 1 }, pi = LX / n3; let P = [{ p: 1, y0: 6.66, d: 2.0, n: n1, ...ola() }, { p: 0, y0: 4.52 }, { p: 1, y0: 4.44, d: 1.95, n: n2, ...ola() }, { p: 0, y0: 2.42 }, { p: 1, y0: 2.36, d: 2.05, n: n3, am: 0, fr: 1 }, { p: 1, e: 0, y0: 2.36, d: 2.05, n: Math.round(LZ / pi), am: 0, fr: 1 }];
    let t = 1.0, s = 1; P.forEach((o, k) => { o.e ??= 1; o.y0 *= e; o.d = (o.d || 0) * e; o.s = o.e ? s : 1; if (o.e) s = -s; const L = o.e ? LZ : LX, T = (o.p ? 2.35 : 1.75) * (o.e ? 1 : .86) / v; o.w = (o.e ? LX : LZ) / 2; o.pi = o.w * 2 / o.n; o.a = -o.s * (L / 2 + .34); o.b = o.s * (L / 2 + .14); o.t0 = t; o.t1 = t + T; t += T + .80 / v; }); this.P = P; this.fi = P[P.length - 1].t1; this.k = 0; this.G = new Migas(900, R, (X, Z) => Math.abs(X) < LX / 2 + fu && Math.abs(Z) < LZ / 2 + fu ? M.alto(X, Z) : -D - 1);
  }
  sesgo(o, p) { return o.am ? o.am * Math.sin(p * o.fr) : 0; }
  /* herramienta en el instante t: [pasada, sitio a lo largo, altura] */
  util(t) { const P = this.P, m = .40 / this.v; let k = 0; while (k < P.length - 1 && t > P[k].t1 + m) k++; const o = P[k]; if (t < o.t0) { const u = clamp(1 - (o.t0 - .04 - t) / (k ? m - .04 : .85)); return [o, o.a, 5.4 * (1 - easeOut(u))]; } if (t <= o.t1) return [o, lerp(o.a, o.b, suave3((t - o.t0) / (o.t1 - o.t0), .2)), 0]; const f = (t - o.t1) / m; return [o, o.b + o.s * .08 * easeOut(f * 3), 5.6 * easeIn(clamp(f))]; }
  update(dt) {
    const { M, G, R, LX, LZ, fu } = this, t = this.t, o = this.P[this.k]; this.heat = this.k / 10;
    if (o) { const h = this.avisa(o, o.t0 - .04, .09); if (h) this.so('pof', .5, 0, .8, 0, h); }
    if (o && t > o.t0) {
      const p1 = this.util(t - dt)[1], p = this.util(Math.min(t, o.t1))[1], L = (o.e ? LZ : LX) / 2, v = Math.abs(p - p1) / dt, ix = q => o.e ? M.iz(q) : M.ix(q), c0 = (o.e ? M.ix : M.iz).call(M, -o.w), sh = this.sesgo(o, p), i = Math.round(ix(p)), a0 = o.e ? M.ix(-o.w) : M.iz(-o.w), a1 = o.e ? M.ix(o.w) : M.iz(o.w);
      const Lf = o.p ? a => { const u = ((a - c0) * M.dx - sh) / o.pi; return o.y0 - o.d * Math.pow(.5 - .5 * Math.cos(TAU * u), .85); } : () => o.y0; let V = 0; if (Math.abs(p1) < L + .1 || Math.abs(p) < L + .1) V = M.barre(o.e, ix(p1), ix(p), a0 + 1, a1 - 1, Lf, .52);
      if (!o.p) M.mu = [[o.e, i + (o.s > 0 ? 1 : 0), a0, a1]]; if (V > 0) { this.cama('rasca', clamp(.26 + .5 * v / 3.2, 0, .9), 2, o.e ? 0 : clamp(p / 3, -.6, .6), o.p ? 1.06 : .92); this.mg = (this.mg || 0) + dt * v * 16; while (this.mg > 1) { this.mg--; const u = R.r(-o.w, o.w), r = p + o.s * R.r(.12, .4), x = o.e ? u : r, z = o.e ? r : u; G.echa(x, M.alto(x, z) + .02, z, o.e ? R.r(-.2, .2) : o.s * R.r(.1, .6), R.r(.1, .7), o.e ? o.s * R.r(.1, .6) : R.r(-.2, .2), R.r(.007, .018), M.color(x, z)); } }
      const f0 = o.s > 0 ? i - 4 : i - 34, f1 = o.s > 0 ? i + 34 : i + 4; if (o.e) M.asienta(0, M.nx, f0, f1, 3); else M.asienta(f0, f1, 0, M.nz, 3); if (p * o.s > L - .30 && !o.c) { o.c = 1; this.so('derrumbe', o.p ? .62 : .8, o.e ? 0 : .4, 1, 0, .12); } if (t > o.t1) { this.k++; M.mu = []; }
    }
    /* lo que ha caído al foso se va asentando */
    this.fr = (this.fr || 0) + 1; const { nx, nz } = M, bo = Math.ceil((fu + .06) / M.dx), f = this.fr % 4; if (f === 0) M.asienta(0, nx, 0, bo); else if (f === 1) M.asienta(0, nx, nz - bo, nz); else if (f === 2) M.asienta(0, bo, 0, nz); else M.asienta(nx - bo, nx, 0, nz);
    G.paso(dt); if (t > this.fi + 1.4) this.acaba(1.5);
  }
  render(g) {
    const t3 = Tres.de(g), t = this.td(g), { LX, LZ, De, fu } = this, z1 = smooth(0, 2.4, t - this.fi), a = .16 * Math.sin(t * .2 + .6) + .20 * z1, H = lerp(15.6, 13.0, z1), Z = lerp(11.2, 9.4, z1); this.cam(g); const [cj] = mallas(t3);
    t3.empieza({ ...this.F0, ojo: [Math.sin(a) * Z, H, Math.cos(a) * Z], centro: [0, -.2, lerp(-.1, .1, z1)], campo: lerp(29.5, 27.5, z1), R: 5.2, C: [0, .1, 0], luz: [.74, .52, -.32], ao: 1.05, blando: .8 }); mesaFondo(t3, this.F0, -De - .06); foso(t3, LX, LZ, De, fu);
    const ar = this.mate({ mat: 'arena', A: [this.NL, 1 / this.H, 0, 30], tm: capasTex(t3, 'peine', this.Q) }), ar0 = { ...ar, A: [0, 0, 0, 30] }; t3.pon(cj, [{ y: -De / 2 - .01, s: [LX / 2 - .015, De / 2 - .01, LZ / 2 - .015], c: hex('#e9dfd0'), o: [this.rx, 0, 0] }], { B: .02, mat: 'madera', r: .6, rel: .4 }); t3.pon(this.M.malla(t3, 'peine'), [{ c: [1, 1, 1] }], ar); grumos(t3, this.G, ar0);
    const [o, p, y] = this.util(t); if (y < 5.3) {
      const q = o.e ? (o.s > 0 ? Q0 : qEje(0, 1, 0, PI)) : qEje(0, 1, 0, PI / 2 * o.s), sh = this.sesgo(o, p) * (o.e && o.s < 0 ? -1 : 1), ve = (X, Y, Zz) => { const u = qRot(q, [X, Y, Zz]); return { x: (o.e ? 0 : p) + u[0], y: y + u[1], z: (o.e ? p : 0) + u[2], q }; };
      const w = o.w + (o.am ? o.am * .5 : 0), id = 'util' + (o.p ? o.n + '_' + o.w + '_' + o.d.toFixed(3) + (o.am ? 'o' : '') : o.w), me = t3.malla(id, () => { const N = o.p ? o.n * 14 : 2, B = [], A = [], W = o.p ? o.w + (o.am ? .13 : 0) : o.w; for (let i = 0; i <= N; i++) { const u = lerp(-W, W, i / N); B.push([u, o.p ? -o.d * Math.pow(.5 - .5 * Math.cos(TAU * (u + o.w) / o.pi), .85) : 0]); A.unshift([u, .52]); } return Malla.tiraZ([...B, ...A], N + 1); });
      t3.pon(me, [{ ...ve(sh, o.y0 + .004, 0), s: [1, 1, .022], c: hex('#e6e9ed') }], { me: 1, r: .20 }); t3.pon(cj, [{ ...ve(sh, o.y0 + .56, 0), s: [w * .96, .085, .10], c: this.ac }], { B: .05, r: .3 }); t3.pon(cj, [{ ...ve(sh, o.y0 + .76, 0), s: [Math.min(.62, w * .4), .14, .12], c: hex('#d9ad78'), o: [this.rx, 0, 0] }], { B: .10, mat: 'madera', r: .45, rel: .4 });
    }
    t3.acaba();
  }
};

/* ===== Arena en el cristal: un chorrito de arena de colores va llenando un cuadro y cada color deja su duna ===== */
SCENES.arte = class extends Calma {
  init() {
    this.textura('arena'); const { R } = this, v = this.v = this.o('v', () => 1); let C = this.tinta(4); if (R.chance(.5)) C = C.slice().reverse(); this.C = C; const luc = c => c[0] * .3 + c[1] * .6 + c[2] * .1; this.fondoDe(C, .55); this.rx = R.r(60);
    const W = this.W = 4.3, Hc = this.Hc = 5.9, N = this.N = 316, dz = this.dz = W / N; this.h = new Float32Array(N); this.hp = new Float32Array(N); this.TX = 512; this.es = 7; this.D = new Uint8Array(512 * 512 * 4); this.m = .60;
    /* tandas de color: reparto del área y recorrido del embudo */
    const nl = R.i(12, 15), A = W * Hc * .905, pe = [...Array(nl)].map(() => R.r(.7, 1.35)), su = pe.reduce((a, b) => a + b, 0), tipo = R.pick(['olas', 'olas', 'picos', 'zigzag']), T = 19 / v; let t = 1.05, q = R.sign(); this.tan = pe.map((p, i) => { const d = T * p / su, o = { t0: t, t1: t + d, A: A * p / su, c: C[i % C.length], q, z: [], i }; const a = W * .42; if (i > nl - 3) o.nivela = 1; o.f = tipo === 'olas' ? u => a * q0(o) * Math.cos(PI * u) * (1 - .0 * u) : tipo === 'picos' ? u => a * [(-.95), 0, .95, -.45, .45][(i * 2 + (u > .5 ? 1 : 0)) % 5] : u => a * q0(o) * (1 - 2 * Math.abs(mod(u * 1.5 + .0, 2) - 1)); q = -q; t += d; return o; }); function q0(o) { return o.q; }
    this.fi = t; this.zn = null; this.G = new Migas(260, R, (x, z) => this.alt(z)); this.k = 0; this.vz = 0; this.ch = 0; this.cg = C[0]; this.V = 0;
  }
  alt(z) { const i = clamp(Math.floor((z + this.W / 2) / this.dz), 0, this.N - 1); return this.h[i]; }
  update(dt) {
    const { h, hp, N, dz, W, tan: L, m, G, R } = this, t = this.t, o = L[this.k]; this.heat = this.k / L.length * .5;
    if (this.zn === null) this.zn = L[0].f(0); const a0 = this.zn; let ob = a0; if (o) { const u = clamp((t - o.t0) / (o.t1 - o.t0)); const qf = o.nivela ? 0 : o.f(u); if (o.nivela || this.alt(qf) > this.Hc - 1.05) { let b = 0, bs = 1e9; for (let i = 12; i < N - 12; i += 3) { const s = h[i - 9] + h[i] + h[i + 9] + Math.abs((i + .5) * dz - W / 2 - a0) * .10; if (s < bs) { bs = s; b = i; } } ob = (b + .5) * dz - W / 2; } else ob = qf; }
    this.zn += clamp((ob - a0) * (1 - Math.exp(-dt * 9)), -4.6 * dt, 4.6 * dt); const vz = (this.zn - a0) / dt; this.vz += (vz - this.vz) * Math.min(1, dt * 10); const z = this.zn, on = o && t > .95 && t > o.t0 - .1; this.ch += ((on ? 1 : 0) - this.ch) * Math.min(1, dt * 9);
    if (t > L[0].t0 && t < this.fi + .8) {
      if (o) this.cg = o.c; const col = this.cg, dA = o ? o.A / (o.t1 - o.t0) * dt : 0, r = .085; let w = 0; const i0 = Math.max(0, Math.floor((z - r + W / 2) / dz)), i1 = Math.min(N - 1, Math.ceil((z + r + W / 2) / dz)), g = i => Math.max(0, 1 - Math.pow(((i + .5) * dz - W / 2 - z) / r, 2)); for (let i = i0; i <= i1; i++) w += g(i); if (w > 0) for (let i = i0; i <= i1; i++) h[i] += dA * g(i) / w / dz;
      /* la arena resbala desde donde cae hacia los dos lados */
      const c = clamp(Math.round((z + W / 2) / dz), 1, N - 2), dm = m * dz; for (let k = 0; k < 8; k++) { for (let i = c; i < N - 1; i++) { const e = (h[i] - h[i + 1] - dm) / 2; if (e > 0) { h[i] -= e; h[i + 1] += e; } } for (let i = c; i > 0; i--) { const e = (h[i] - h[i - 1] - dm) / 2; if (e > 0) { h[i] -= e; h[i - 1] += e; } } for (let i = N - 1; i > 0; i--) { const e = (h[i] - h[i - 1] - dm) / 2; if (e > 0) { h[i] -= e; h[i - 1] += e; } } for (let i = 0; i < N - 1; i++) { const e = (h[i] - h[i + 1] - dm) / 2; if (e > 0) { h[i] -= e; h[i + 1] += e; } } }
      const { D, TX, es } = this, px = TX / es, x0 = TX / 2 - W / 2 * px, K = [0, 1, 2].map(j => Math.round(Math.sqrt(clamp(col[j])) * 255)); for (let i = 0; i < N; i++) { if (h[i] > hp[i]) { const X = Math.round(x0 + (i + .5) * dz * px), a = Math.max(0, Math.floor(hp[i] * px)), b = Math.min(TX - 1, Math.ceil(h[i] * px) + 5); const k0 = i ? 0 : -9, k1 = i < N - 1 ? 1 : 9; for (let y = a; y <= b; y++) for (let k = k0; k <= k1; k++) { const d = ((TX - 1 - y) * TX + clamp(X + k, 0, TX - 1)) * 4; D[d] = K[0]; D[d + 1] = K[1]; D[d + 2] = K[2]; D[d + 3] = 255; } } hp[i] = h[i]; } this.suc = 1;
      if (o) { this.cama('vierte', .62 + .10 * Math.sin(t * 1.7), 2, clamp(z / 3.2, -.6, .6), .96 + .05 * (this.k % 3)); this.mg = (this.mg || 0) + dt * 46; while (this.mg > 1) { this.mg--; G.echa(R.r(-.14, .14), this.alt(z) + .03, z + R.r(-.05, .05), R.r(-.2, .2), R.r(.3, 1.3), R.r(-.8, .8), R.r(.006, .013), o.c); }
        if (t > o.t1) this.k++; }
    }
    G.paso(dt); if (t > this.fi + 1.5) this.acaba(1.5);
  }
  render(g) {
    const t3 = Tres.de(g), t = this.td(g), { W, Hc, N, dz, h } = this, z1 = smooth(-.4, 2.2, t - this.fi), a = .20 * Math.sin(t * .22 - .5) * (1 - z1 * .7), D = lerp(17.9, 17.3, z1), yc = lerp(3.35, 3.0, z1); this.cam(g); const [cj] = mallas(t3), x1 = .26;
    t3.empieza({ ...this.F0, ojo: [Math.cos(a) * D, yc + 2.0, Math.sin(a) * D], centro: [0, yc, 0], campo: 30, R: 6.4, C: [0, 2.8, 0], luz: [.70, .55, -.42], ao: 1.0, blando: 1.2 }); mesaFondo(t3, this.F0, -.62);
    /* arena: cara que da al cristal y la superficie de arriba */
    const n = 158, v = this.vv || (this.vv = new Float32Array((n + 1) * 40)), X = this.xx || (this.xx = (() => { const x = []; for (let i = 0; i < n; i++) for (const k of [0, 2]) { const p = i * 4 + k; x.push(p, p + 1, p + 4, p + 1, p + 5, p + 4); } return new Uint32Array(x); })()), sy = this.es / 2;
    for (let i = 0; i <= n; i++) { const j = Math.min(N - 1, i * 2), z = i / n * W - W / 2, y = h[j], s = (h[Math.min(N - 1, j + 3)] - h[Math.max(0, j - 3)]) / (6 * dz), l = 1 / Math.hypot(1, s); [[x1, 0, 1, 0, 0], [x1, y, 1, 0, 0], [x1, y, 0, l, -s * l], [-x1, y, 0, l, -s * l]].forEach(([a, b, nx, ny, nz], k) => { const o = (i * 4 + k) * 10; v[o] = a; v[o + 1] = b - sy; v[o + 2] = z; v[o + 3] = nx; v[o + 4] = ny; v[o + 5] = nz; v[o + 9] = .001; }); }
    if (this.suc !== 0 || !this.tx) { this.tx = t3.datos('arte', 512, 512, this.D); this.suc = 0; } const ar = { mat: 'arena', r: .88, rel: .42, A: [-.22, 1 / this.es, 0, 34], tm: this.tx }; t3.pon(t3.viva('arte', v, X), [{ y: sy, c: [1, 1, 1] }], ar); this.G.pinta(t3);
    /* marco de madera, peana y cristales */
    const md = { B: .05, mat: 'madera', r: .42, rel: .5 }, cm = hex('#cf9d66'), b = .15; t3.pon(cj, [{ y: -.15, s: [.46, b, W / 2 + b * 2], c: cm, o: [this.rx, 0, 0] }, { y: Hc / 2 + .12, z: -W / 2 - b, s: [.46, Hc / 2 + .16, b], c: cm, o: [this.rx + 4, 2, 0] }, { y: Hc / 2 + .12, z: W / 2 + b, s: [.46, Hc / 2 + .16, b], c: cm, o: [this.rx + 9, 5, 0] }, { y: -.45, s: [.8, .16, W / 2 + .1], c: mul(cm, .8), o: [this.rx, 7, 0] }], md);
    t3.pon(cj, [{ x: -x1 - .03, y: Hc / 2, s: [.02, Hc / 2, W / 2], c: mixL(this.F0.bg1, [1, 1, 1], .55) }], { B: .01, r: .5, sin: 1 });
    /* embudo y chorro */
    const z = this.zn ?? 0, yn = Hc + .62 + (t < .95 ? 3.5 * (1 - easeOut(t / .95)) : 0) + (t > this.fi + .1 ? 4 * easeIn((t - this.fi - .1) / .9) : 0), ya = this.alt(z), ti = clamp(-this.vz * .02, -.12, .12); if (yn < Hc + 3.4) {
      t3.pon(t3.malla('embudo16', () => Malla.torno([[.055, 0], [.085, 0], [.095, .34], [.52, .92], [.56, .94], [.56, 1.0], [.50, 1.0], [.50, .95], [.06, .36], [.055, 0]], 48)), [{ y: yn, z, q: qEje(1, 0, 0, ti), c: hex('#e4e7ea') }], { me: 1, r: .14 }); t3.pon(t3.malla('miga2', () => Malla.esfera(28, 14)), [{ y: yn + .98 * Math.cos(ti), z: z + .98 * Math.sin(ti), q: qEje(1, 0, 0, ti), s: [.48, .24, .48], c: this.cg }], { mat: 'arena', r: .9, rel: .4, A: [0, 0, 0, 34] });
      if (this.ch > .02 && yn - ya > .02) { const L = (yn + .04 - ya) / 2, r = .040 * this.ch; t3.pon(vastago(t3), [{ y: ya + L, z, s: [r / .06, L, r / .06], c: this.cg, o: [0, t * 9, 0] }], { mat: 'arena', r: .9, rel: .5, A: [0, 0, 0, 40], sin: 1 }); } }
    t3.acaba();
  }
};

/* ===== Apisonadora: un rodillo de acero aplasta fila a fila bolas de nieve, tizas o bloques de arena ===== */
/* cascote: piedrecita irregular de caras planas */
const casco = () => { const m = Malla.esfera(7, 5), v = m.v, x = m.x, o = [], q = []; const f = (a, b, c) => 1 + .20 * Math.sin(a * 5.1 + b * 3.7) * Math.cos(c * 4.3 - a * 2.9); for (let i = 0; i < x.length; i += 3) { const P = [0, 1, 2].map(k => { const p = x[i + k] * 10, a = v[p], b = v[p + 1], c = v[p + 2], e = Math.max(Math.abs(a), Math.abs(b), Math.abs(c)), s = f(a, b, c) * lerp(1, 1 / e, .35) * .92; return [a * s, b * s, c * s]; }), n = V3.n(V3.cr(V3.sub(P[1], P[0]), V3.sub(P[2], P[0]))), g = n[0] * P[0][0] + n[1] * P[0][1] + n[2] * P[0][2] < 0 ? -1 : 1; if (!(Math.abs(n[0]) + Math.abs(n[1]) + Math.abs(n[2]) > .1)) continue; for (const p of P) { q.push(o.length / 10); o.push(...p, n[0] * g, n[1] * g, n[2] * g, 0, 0, 0, 0); } } return { v: o, x: q }; };
const FORMAS16 = { cubo: [.26, .26, .26], bola: [.27, .27, .27], bote: [.25, .24, .25], barra: [.30, .13, .13] };
SCENES.apisona = class extends Calma {
  init() {
    this.textura('nieve nieve tiza tiza arena'); const { R } = this, v = this.v = this.o('v', () => 1), C = this.C = this.tinta(2); this.fondoDe(C); this.ac = hex(R.pick(['#ff5a3c', '#ffb52e', '#2fb8a8', '#e8437a', '#3b7de0'])); this.rx = R.r(60);
    const F = this.fo = this.o('fo', () => R.pick(this.sx === 'N' ? ['bola', 'bola', 'cubo'] : this.sx === 'T' ? ['barra', 'barra', 'cubo', 'bote'] : ['cubo', 'bote', 'bola'])), m = this.md = FORMAS16[F] || FORMAS16.cubo, H = this.H = m[1] * 2, px = F === 'barra' ? .70 : .64, pz = F === 'barra' ? .40 : .62, NX = this.NX = F === 'barra' ? 6 : 6, NZ = this.NZ = F === 'barra' ? 17 : 11, LX = this.LX = NX * px + .10, LZ = this.LZ = NZ * pz + .10; this.Rr = .66;
    const cols = repartoC(R, C, NX, NZ), ce = .125, n = m.map(a => Math.max(1, Math.round(a * 2 / ce))), O = this.O1 = []; const V = [];
    for (let i = 0; i < NX; i++) for (let j = 0; j < NZ; j++) { const o = { x: (i - (NX - 1) / 2) * px, z: (j - (NZ - 1) / 2) * pz + R.r(-.03, .03), c: cols[i * NZ + j], j, g: F === 'bote' || F === 'bola' ? R.r(TAU) : 0, o: [R.r(60), R.r(60), R.r(60)], a: V.length, k: 0, t0: .05 + (j / NZ) * .55 + i * .012 };
      for (let a = 0; a < n[0]; a++) for (let b = 0; b < n[1]; b++) for (let c = 0; c < n[2]; c++) { const X = (a + .5) / n[0] * 2 - 1, Y = (b + .5) / n[1] * 2 - 1, Z = (c + .5) / n[2] * 2 - 1; if (F === 'bola' && X * X + Y * Y + Z * Z > 1.02 || F === 'bote' && X * X + Z * Z > 1.05 || F === 'barra' && Y * Y + Z * Z > 1.2) continue; const e = R.r(1.0, 1.5); V.push([o.x + X * m[0], (Y + 1) * m[1], o.z + Z * m[2], m[0] / n[0] * e, m[1] / n[1] * e, m[2] / n[2] * e, X * R.r(.02, .13) + R.r(-.03, .03), R.r(.0, .10) + Z * R.r(.0, .07), R.r(-1.2, 1.2), R.r(.4, 1), 1, 0]); } o.b = V.length; O.push(o); }
    this.V = V; for (const p of V) p[11] = R.chance(F === 'barra' ? .16 : .10) ? 1 : 0;
    /* costra que va quedando: el polvo de cada pieza se reparte por su hueco y un poco más, con el borde roto */
    const M = this.M = new Manto(LX + .5, LZ + .5, .034), { nx, nz, dx } = M, rn = Float32Array.from({ length: 4096 }, () => R.n()), nv = (x, z, k) => { x = x * k + 40; z = z * k + 40; const i = Math.floor(x), j = Math.floor(z), u = x - i, w = z - j, a = u * u * (3 - 2 * u), b = w * w * (3 - 2 * w), f = (i, j) => rn[((i & 63) + (j & 63) * 64)]; return lerp(lerp(f(i, j), f(i + 1, j), a), lerp(f(i, j + 1), f(i + 1, j + 1), a), b); }, me = F === 'bola' ? 1.16 : 1.22, cu = this.cu = new Float32Array(nx * nz), gr = this.gr = new Float32Array(nx * nz), mj = new Float32Array(nx * nz);
    for (let j = 0, p = 0; j < nz; j++) for (let i = 0; i < nx; i++, p++) { const x = M.x0 + i * dx, z = M.z0 + j * dx; gr[p] = .42 * nv(x, z, 4.3) + .33 * nv(x + 9, z, 10) + .25 * nv(x, z + 7, 23); if (Math.abs(x) > LX / 2 + .10 || Math.abs(z) > LZ / 2 + .10) M.b[p] = -.6; }
    for (const o of O) { const w = m[0] * me + .10, l = m[2] * me + .10; for (let j = Math.max(0, Math.floor(M.iz(o.z - l))); j <= Math.min(nz - 1, M.iz(o.z + l)); j++) for (let i = Math.max(0, Math.floor(M.ix(o.x - w))); i <= Math.min(nx - 1, M.ix(o.x + w)); i++) { const p = j * nx + i, X = Math.abs(M.x0 + i * dx - o.x) / w, Z = Math.abs(M.z0 + j * dx - o.z) / l, d = F === 'bola' || F === 'bote' ? Math.hypot(X, Z) : Math.pow(X ** 6 + Z ** 6, 1 / 6), e = 1 - d + (nv(M.x0 + i * dx + o.c[0] * 50 + o.x * 3, M.z0 + j * dx, 9) - .5) * .42; if (e > mj[p] && M.b[p] >= 0) { mj[p] = e; cu[p] = smooth(0, .10, e); const t = .92 + .16 * gr[p]; for (let k = 0; k < 3; k++) M.c[p * 3 + k] = Math.min(1, o.c[k] * t); } } }
    this.Sa = new Saco(V.length + 4); const Z = LZ / 2 + .75, vz = 1.0 * v; this.za = -Z - .35; this.zb = Z + .15; this.t0 = 1.35; this.t1 = this.t0 + (this.zb - this.za) / vz; this.t2 = this.t1 + .45 / v; this.t3 = this.t2 + (this.zb - this.za + .4) / (1.75 * v); this.fi = this.t3; this.hb = .10; this.hb2 = .062; this.G = new Migas(1000, R, (x, z) => Math.abs(x) < LX / 2 + .1 && Math.abs(z) < LZ / 2 + .1 ? .02 : -.44); this.nr = 0;
  }
  /* centro del rodillo (z), altura extra y giro */
  rod(t) { const { za, zb, t0, t1, t2, t3, v } = this; if (t < t0) return [za, 4.6 * (1 - easeOut(clamp((t - .35) / .85))), 0]; if (t < t1) return [lerp(za, zb, suave3((t - t0) / (t1 - t0), .07)), 0, 0]; if (t < t2) return [zb, 0, 1]; const u = (t - t2) / (t3 - t2); return [lerp(zb, za - .4, suave3(u, .14)), 7 * easeIn(clamp((t - t3) * v / .9)), 1]; }
  /* altura libre bajo el rodillo a distancia d de su eje */
  hueco(d, h) { const R = this.Rr; return Math.abs(d) >= R ? 9 : R + h - Math.sqrt(R * R - d * d); }
  update(dt) {
    const { V, G, R, H, Rr } = this, t = this.t, [z, y] = this.rod(t), [z0] = this.rod(t - dt), vz = (z - z0) / dt; this.heat = clamp((t - this.t0) / (this.t1 - this.t0)) * .6; const pan = x => clamp(x / 3, -.6, .6);
    for (let j = this.kj || 0; j < this.NZ && t >= .05 + (j / this.NZ) * .55 + .31; j++) { this.kj = j + 1; if (j % 2 === 0) this.so('pof', .34, 0, .85 + .2 * R.n(), 0, .05); }
    { const h = this.avisa('ap', 1.2, .09); if (h) this.so('pof', .7, 0, .66, 0, h); }      // el rodillo se posa
    if (y > .02) { G.paso(dt); if (t > this.fi + 1.2) this.acaba(1.4); return; } 
    const ida = t < this.t2, h = ida ? this.hb : this.hb2;
    /* el crujido se pide .15 s antes, donde estará el rodillo: al morder la pieza y al reventarla */
    if (ida) { const z = this.rod(t + .15)[0]; for (const o of this.O1) { const d = o.z - this.md[2] - z; if (!o.s1) { if (d < Rr && this.hueco(d, h) < H * .96) { o.s1 = 1; this.so('cruje', .60 + .20 * R.n(), pan(o.x), .92 + .16 * R.n(), 0, .17); } } else if (!o.s2 && this.hueco(o.z - z, h) < H * .52) { o.s2 = 1; this.so('cruje', .44 + .16 * R.n(), pan(o.x), .84 + .12 * R.n(), 0, .15); } } }
    if (ida) for (const o of this.O1) { if (o.k > 1) continue; const d = o.z - this.md[2] - z; if (!o.k) { if (d < Rr && this.hueco(d, h) < H * .96) { o.k = 1; o.q = 0; this.echa(o, 5); } } else if (!o.q && this.hueco(o.z - z, h) < H * .52) { o.q = 1; this.echa(o, 7); } if (o.k && o.z + this.md[2] < z - .02) o.k = 2; }
    for (const o of this.O1) { if (!o.k || (o.k === 2 && ida) ) continue; if (!ida && Math.abs(o.z - z) > Rr) continue; for (let i = o.a; i < o.b; i++) { const p = V[i], c = this.hueco(p[2] - z + (ida ? -.0 : 0), h); if (c < H) { const f = c / H; if (f < p[10]) p[10] = f; } } }
    if (Math.abs(vz) > .05 && Math.abs(z) < this.LZ / 2 + .6) this.cama('roce', clamp(ida ? .27 + .19 * Math.abs(vz) : .34 + .26 * Math.abs(vz), 0, 1), 2, 0, ida ? .84 : .95);
    /* detrás de la línea de contacto queda la costra; a la vuelta se alisa */
    const { M, cu, gr } = this, nx = M.nx, j0 = Math.max(0, Math.floor(M.iz(Math.min(z, z0) + (ida ? .10 : -.06)))), j1 = Math.min(M.nz - 1, Math.ceil(M.iz(Math.max(z, z0) + (ida ? .10 : -.06)))); for (let j = j0; j <= j1; j++) for (let i = 0, p = j * nx; i < nx; i++, p++) if (cu[p] > 0) { if (ida) M.s[p] = this.hb * cu[p] * (.42 + .80 * gr[p]); else M.s[p] = Math.min(this.hb2, this.hb2 * Math.pow(cu[p], .5) * (.86 + .25 * gr[p])); }
    G.paso(dt); if (t > this.fi + 1.2) this.acaba(1.4);
  }
  echa(o, n) { const { G, R, md, H } = this; for (let i = 0; i < n; i++) { const a = R.r(TAU); G.echa(o.x + Math.cos(a) * md[0], R.r(.05, H * .8), o.z + md[2] * R.r(.2, 1), Math.cos(a) * R.r(.1, .6), R.r(.3, 1.3), R.r(.2, 1.1), R.r(.008, .024), o.c); } }
  render(g) {
    const t3 = Tres.de(g), t = this.td(g), { LX, LZ, V, Sa, md, H, Rr } = this, z1 = smooth(-.2, 2.2, t - this.fi), a = .18 * Math.sin(t * .2 + .4) * (1 - z1), el = lerp(.90, 1.18, z1), D = lerp(17.4, 16.4, z1); this.cam(g); const [cj, c1] = mallas(t3), [zr, y] = this.rod(t);
    t3.empieza({ ...this.F0, ojo: [Math.sin(a) * Math.cos(el) * D, Math.sin(el) * D, Math.cos(a) * Math.cos(el) * D], centro: [0, .1, lerp(.35, .1, z1)], campo: 30.5, R: 6.6, C: [0, .4, 0], luz: [.62, .72, .34], ao: 1.05, blando: 1.0 }); mesaFondo(t3, this.F0, -.44);
    t3.pon(cj, [{ y: -.22, s: [LX / 2 + .16, .22, LZ / 2 + .16], c: hex('#efece6'), o: [this.rx, 0, 0] }], { B: .06, mat: 'marmol', r: .22, C2: hex('#a9a6a4'), A: [0, 0, 0, 0] });
    const ar = this.mate({ mat: 'arena', r: .88, rel: .42, A: [0, 0, 0, 30] }), E = []; Sa.n = 0;
    for (const o of this.O1) { if (!o.k) { const u = t - o.t0; if (u < 0) continue; const T = .36, w = u / T, b = w < 1 ? 3.4 * (1 - w * w) : w < 1.55 ? .10 * Math.sin((w - 1) / .55 * PI) : 0; E.push({ x: o.x, y: b + md[1], z: o.z, q: qEje(0, 1, 0, o.g), s: md, c: o.c, o: o.o }); } else for (let i = o.a; i < o.b; i++) { const p = V[i], f = p[10], e = 1 - f; if (!p[11] && (o.k === 2 || p[2] < zr - .02) && f < .5) continue; Sa.mete(p[0] + p[6] * e, Math.max(p[1] * f, p[4] * Math.max(f, .16)), p[2] + p[7] * e, p[3] * (1 + .28 * e * p[9]), p[4] * Math.max(f, .16 + .14 * p[9] * e), p[5] * (1 + .28 * e * p[9]), o.c, o.o[0] + p[0], o.o[1] + p[1], o.o[2] + p[2], p[8] * e); } }
    const F = this.fo, ma = F === 'bola' ? t3.malla('bola17', () => Malla.esfera(40, 26)) : F === 'bote' ? t3.malla('bote17', () => Malla.torno([[0, 1], [.90, 1, 1], [.965, .975], [1, .90, 1], [1, -.90], [.965, -.975], [.90, -1], [0, -1]], 48)) : F === 'barra' ? t3.malla('barra17', () => { const m = Malla.torno([[0, 1], [.80, 1, 1], [.95, .985], [1, .95, 1], [1, -.95], [.95, -.985], [.80, -1], [0, -1]], 30); for (let i = 0; i < m.v.length; i += 10) { let a = m.v[i], b = m.v[i + 1]; m.v[i] = b; m.v[i + 1] = -a; a = m.v[i + 3]; b = m.v[i + 4]; m.v[i + 3] = b; m.v[i + 4] = -a; } return m; }) : cj; if (E.length) t3.pon(ma, E, F === 'cubo' ? { ...ar, B: .035 } : ar); if (Sa.n) t3.lote(t3.malla('casco', casco), Sa, 0, Sa.n, 1, ar); t3.pon(this.M.malla(t3, 'costra'), [{ c: [1, 1, 1] }], ar); grumos(t3, this.G, ar);
    /* rodillo con su horquilla */
    if (y < 4.5) { const w = LX / 2 + .10, Y = Rr + y + (t < this.t2 ? this.hb : this.hb2), gi = (zr - this.za) / Rr, q = qMul(qEje(1, 0, 0, gi), qEje(0, 0, 1, PI / 2)); t3.pon(t3.malla('rodi17', () => Malla.torno([[0, 1], [.80, 1], [.80, .97], [.90, .97], [.90, 1, 1], [.97, 1, 1], [1, .985, 1], [1, -.985], [.97, -1], [.90, -1], [.90, -.97], [.80, -.97], [.80, -1], [0, -1]], 96)), [{ y: Y, z: zr, q, s: [Rr, w, Rr], c: hex('#dfe3e8') }], { me: 1, r: .20, mat: 'acero', A: [1.5, 46, 1.5, 0] });
      t3.pon(cj, [-1, 1].flatMap(k => [{ x: k * (w + .12), y: Y + .62, z: zr - .0, s: [.07, .82, .20], c: this.ac }]).concat([{ y: Y + 1.42, z: zr, s: [w + .19, .11, .22], c: this.ac }]), { B: .05, r: .3 }); t3.pon(vastago(t3), [-1, 1].map(k => ({ x: k * (w + .16), y: Y, z: zr, q: qEje(0, 0, 1, PI / 2), s: [2.0, .10, 2.0], c: PLATA })), { me: 1, r: .16 }); t3.pon(cj, Array.from({ length: 6 }, (_, i) => { const a = gi + i * TAU / 6; return { x: w + .005, y: Y + Math.cos(a) * Rr * .62, z: zr + Math.sin(a) * Rr * .62, s: [.03, .06, .06], c: NEGRO }; }), { B: .02, r: .4 }); }
    t3.acaba(); this.letrero(g, Math.round(this.O1.reduce((s, o) => s + (o.k ? 1 : 0), 0) / this.O1.length * 100) + '%', -640, 112);
  }
};
