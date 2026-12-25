/* scenes13.js: apartado Relax. Animaciones sin prisa en las que algo se completa y queda perfecto:
   pintura que se mezcla, arena cortada, suciedad que se va, cuentas que se alinean, piezas que encajan… */
'use strict';

class Calma extends Scene {
  /* con «sonidos de rebote» suena el ruido de lo que pasa (corte, agua, clic); con piano, la siguiente nota de la pieza */
  suena(fx, v = .6, pan = 0, r = 1) { if (fx && this.S.asmr) this.S.fx(fx, v, pan, r); else this.S.next(v, pan); }
  /* instante que se está dibujando, entre dos pasos */
  td(g) { return this.t - DT * (1 - g.a); }
  acaba(d = 2.2, v = .8) { if (this.fin) return; this.fin = this.t; this.S.finale(v); this.finish(d); }
}
/* manchas irregulares de 0 a 1, sin trama */
const azarXY = (x, y) => { let n = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) | 0; n = Math.imul(n ^ n >>> 13, 1274126177); return ((n ^ n >>> 16) >>> 0) / 4294967296; };
const nube = (x, y) => { let v = 0, a = .55; for (let o = 0; o < 4; o++) { const i = Math.floor(x), j = Math.floor(y), u = smooth(0, 1, x - i), w = smooth(0, 1, y - j); v += a * lerp(lerp(azarXY(i, j), azarXY(i + 1, j), u), lerp(azarXY(i, j + 1), azarXY(i + 1, j + 1), u), w); x = x * 2.1 + 17; y = y * 2.1 + 5; a *= .5; } return v; };
const ondeo = (x, y) => .5 + .25 * (Math.sin(x * 1.7 + Math.sin(y * 1.3) * 1.9) + Math.sin(y * 2.3 + Math.sin(x * .9) * 2.1));

/* ===== Mezcla de pintura: un palo remueve los botes de color hasta que sólo queda uno ===== */
SCENES.mezcla = class extends Calma {
  init() {
    const { R } = this, N = this.N = 380, C = [
      ['#ffd21f', '#1684e0'], ['#ff3b3b', '#ffd21f'], ['#ff2f92', '#25c4f2'], ['#e8213b', '#fff4e6'], ['#7a3cff', '#ffd9ec'], ['#ff7a1a', '#ffe9b0', '#ff3f6e'], ['#1257d6', '#fff6e8', '#ff5fa8'], ['#00b3a4', '#ffe14d', '#f7fff8'], ['#19c7ff', '#b7ff3c', '#fffbe0'],
      ['#c65d3b', '#f6e3c5', '#e0a33a'], ['#2f5d62', '#f1e4c3', '#9dbf8a'], ['#8e1f3f', '#ffd7cf', '#e8837c'], ['#30638e', '#f3ead7', '#d9772b'], ['#ff2bd6', '#26e0ff', '#fff36b'], ['#5b2a55', '#ffc9b5', '#f9a03f'], ['#0fbf6b', '#ffe45c', '#18a0fb'], ['#ff5a36', '#ffd9a0', '#ff8fc7', '#fff7ea'], ['#1b2a6b', '#4fa3ff', '#e9f7ff']];
    const nc = this.o('nc', () => 0), l = C.filter(c => !nc || c.length === nc), P = this.P = R.shuffle(R.pick(l).slice()).map(hex), n = P.length; this.v = this.o('v', () => 1); this.pat = this.o('pat', () => R.i(0, 3)); this.T = R.r(25, 28); this.R0 = 470; this.y0 = -70;
    const K = this.K = P.map(c => c.map(x => Math.log(Math.max(.012, x)))), k = 2 * this.R0 / N; this.k = k; this.c = [0, 1, 2, 3].map(() => new Float32Array(N * N)); this.b = [0, 1, 2, 3].map(() => new Float32Array(N * N)); this.D = new Uint8Array(N * N * 4); this.fila = new Int16Array(N * 2); this.gam = new Float32Array(1024); for (let i = 0; i < 1024; i++) this.gam[i] = l2s(Math.exp(-4.43 * (1 - i / 1023))) * 255;
    const a0 = R.r(TAU), g0 = [], ns = R.i(1, 3) * n; if (this.pat === 2) for (let i = 0; i < 17; i++) { const q = i ? Math.sqrt(R.n()) * .86 : 0, a = R.r(TAU); g0.push([Math.cos(a) * q, Math.sin(a) * q, R.r(.13, .27), 1 + i % (n - 1 || 1)]); } const me = [0, 0, 0], cu = new Float32Array(n); let tot = 0;
    for (let j = 0; j < N; j++) { const y = (j + .5) / N * 2 - 1, h = Math.sqrt(Math.max(0, 1 - y * y)); this.fila[j * 2] = Math.ceil((1 - h) / 2 * N); this.fila[j * 2 + 1] = Math.floor((1 + h) / 2 * N); }
    for (let j = 0, i = 0; j < N; j++) for (let x = 0; x < N; x++, i++) {
      const X = (x + .5) / N * 2 - 1, Y = (j + .5) / N * 2 - 1, d = Math.hypot(X, Y); let q = 0;
      if (this.pat === 0) q = Math.floor(mod(Math.atan2(Y, X) - a0, TAU) / TAU * ns) % n; else if (this.pat === 1) q = Math.floor(Math.min(.999, d) * (n * 2 + 1)) % n; else if (this.pat === 2) { for (const [a, b, r, s] of g0) if (Math.hypot(X - a, Y - b) < r) q = s % n; } else q = mod(Math.floor((X * Math.cos(a0) + Y * Math.sin(a0) + 1) * n * 1.5), n);
      for (let s = 0; s < 3; s++) this.c[s][i] = K[q][s]; if (d < 1) { cu[q]++; tot++; for (let s = 0; s < 3; s++) me[s] += K[q][s]; }
    }
    /* bordes suaves entre colores */
    for (let s = 0; s < 3; s++) { const q = this.c[s], b = this.b[s]; for (let v = 0; v < 2; v++) { b.set(q); for (let j = 1; j < N - 1; j++) for (let i = j * N + 1; i < j * N + N - 1; i++) q[i] = b[i] * .36 + (b[i - 1] + b[i + 1] + b[i - N] + b[i + N]) * .16; } }
    this.me = me.map(x => x / tot); this.pr = [...cu].map(x => x / tot); this.meC = this.me.map(Math.exp); this.f1 = R.r(TAU); this.f2 = R.r(TAU); this.w1 = R.sign() * R.r(1.5, 1.8); this.w2 = -this.w1 * R.pick([1.618, 2.39, 1.38]); this.fase = 0; this.px = null; this.nt = 0; this.kk = 0; this.fx.off = 0; this.pd = this.palo(0);
  }
  palo(f) { const r = this.R0 - 74, a = this.f1 + this.w1 * f, b = this.f2 + this.w2 * f; return [(Math.cos(a) * .52 + Math.cos(b) * .48) * r, (Math.sin(a) * .52 + Math.sin(b) * .48) * r]; }
  update(dt) {
    const t = this.t, u = this.u = clamp((t - .5) / this.T); this.heat = u * .5; if (++this.kk % 2) return; const h = dt * 2; if (this.fin) { const q = this.c[3]; for (let i = 0; i < q.length; i++) q[i] *= .93; return; } const vel = (1 + 1.35 * smooth(.05, .5, u)) * smooth(0, .06, u) * (1 - smooth(.95, 1, u)) * this.v; this.fase += h * vel; const [x, y] = this.palo(this.fase), [ox, oy] = this.pd; this.pd = [x, y]; this.mueve((x + ox) / 2, (y + oy) / 2, x - ox, y - oy);
    /* la mezcla se iguala poco a poco: casi nada al principio, del todo al final */
    const { c, N, fila, me } = this, k = (.02 + 2.6 * Math.pow(u, 5)) * h + (u > .9 ? smooth(.9, 1, u) * .1 : 0), kh = 1 - Math.exp(-h * (u > .93 ? 5 : .42)); for (let s = 0; s < 4; s++) { const q = c[s], m = s < 3 ? me[s] : 0, z = s < 3 ? k : kh; for (let j = 0; j < N; j++) { const a = j * N; for (let i = a + fila[j * 2], e = a + fila[j * 2 + 1]; i < e; i++) q[i] += (m - q[i]) * z; } }
    this.nt += Math.hypot(x - ox, y - oy); if (this.nt > 250 && u < .97) { this.nt = 0; this.suena('plas', .35 + .25 * u, x / 600, .85 + .4 * u); } if (u >= 1) this.acaba(3);
  }
  /* arrastra la pintura alrededor del palo; el flujo se cierra sobre sí mismo, como en un líquido */
  mueve(px, py, dx, dy) {
    const { N, k, c, b, R0, fila } = this, r = 62, m = 165, q2 = 1 / (r * r), x0 = Math.max(0, Math.floor((px - m + R0) / k)), x1 = Math.min(N - 1, Math.ceil((px + m + R0) / k)), y0 = Math.max(0, Math.floor((py - m + R0) / k)), y1 = Math.min(N - 1, Math.ceil((py + m + R0) / k)), sp = Math.hypot(dx, dy); if (sp < .01) return;
    for (let j = y0; j <= y1; j++) for (let i = x0; i <= x1; i++) {
      const X = (i + .5) * k - R0, Y = (j + .5) * k - R0, ex = X - px, ey = Y - py, d2 = (ex * ex + ey * ey) * q2, bo = clamp((R0 - Math.hypot(X, Y)) / 60), e = Math.exp(-d2) * bo, s = (dx * ey - dy * ex) * 2 * q2; let sx = i - e * (dx - s * ey) / k, sy = j - e * (dy + s * ex) / k; sx = sx < 0 ? 0 : sx > N - 1.01 ? N - 1.01 : sx; sy = sy < 0 ? 0 : sy > N - 1.01 ? N - 1.01 : sy;
      const a = sx | 0, z = sy | 0, f = sx - a, g = sy - z, o = z * N + a, w0 = (1 - f) * (1 - g), w1 = f * (1 - g), w2 = (1 - f) * g, w3 = f * g, p = j * N + i; for (let l = 0; l < 4; l++) { const q = c[l]; b[l][p] = q[o] * w0 + q[o + 1] * w1 + q[o + N] * w2 + q[o + N + 1] * w3; }
      const d = Math.sqrt(d2), la = Math.abs(ex * dy - ey * dx) / (sp * r), hh = 1.25 * Math.exp(-Math.pow((la - .74) / .26, 2)) - .95 * Math.exp(-Math.pow(la / .42, 2)), al = Math.min(1, sp * .05) * bo * (1 - smooth(.75, 1.3, d)); b[3][p] += (hh - b[3][p]) * al;
    }
    for (let l = 0; l < 4; l++) for (let j = y0; j <= y1; j++) { const o = j * N; c[l].set(b[l].subarray(o + x0, o + x1 + 1), o + x0); }
  }
  render(g) {
    const { L, N, c, D, fila, gam } = this, [r, gr, bl, h] = c, e = this.in(.5), z = this.fin ? smooth(0, 1.2, this.t - this.fin) : 0, q = 1023 / 4.43;
    for (let j = 1; j < N - 1; j++) { const o = j * N; for (let i = o + fila[j * 2]; i < o + fila[j * 2 + 1]; i++) { const nx = h[i + 1] - h[i - 1], ny = h[i + N] - h[i - N], l = 1 - (nx * .30 + ny * .42), s = Math.max(0, -(nx * .5 + ny * .8) - .10) * 150, p = i * 4; D[p] = Math.min(255, gam[Math.min(1023, Math.max(0, (r[i] + 4.43) * q)) | 0] * l + s); D[p + 1] = Math.min(255, gam[Math.min(1023, Math.max(0, (gr[i] + 4.43) * q)) | 0] * l + s); D[p + 2] = Math.min(255, gam[Math.min(1023, Math.max(0, (bl[i] + 4.43) * q)) | 0] * l + s); D[p + 3] = 255; } }
    const y0 = this.y0, R0 = this.R0 * lerp(.86, 1, e), pc = L.light ? [1, 1, 1] : mixL(L.bg1, L.ink, .16); this.cam(g, 0, 0, 1 + z * .03); if (L.light) g.put(14, y0 + 40, R0 * 1.22, R0 * 1.22, 1, 0, 3, R0, L.ink, .4, .9, 0, 0, 0); g.disc(0, y0, R0 + 34, pc); g.grid(D, N, N, 0, y0, R0 * 2, R0 * 2, { soft: true }); g.ring(0, y0, R0 + 13, 34, pc); g.ring(0, y0, R0 - 5, 7, [0, 0, 0], .16); g.ring(0, y0, R0 + 27, 5, [1, 1, 1], L.light ? .9 : .22);
    /* reflejo en la superficie */
    g.arc(0, y0, R0 - 42, 13, -2.5, -1.95, [1, 1, 1], .30); g.disc(Math.cos(-1.83) * (R0 - 42), y0 + Math.sin(-1.83) * (R0 - 42), 6.5, [1, 1, 1], .30);
    const [x, y] = this.pd, k = this.fin ? easeIn((this.t - this.fin) / .8) : 1 - easeOut((this.t - .05) / .45), Y = y + y0 - k * 1500, X = x + k * 500, dx = 330 + x * .25, dy = -1250; if (k < .99) { const s = (1 - k); g.seg(x + 26, y + y0 + 30, x + 26 + dx * .3, y + y0 + 30 + dy * .16, 40, [0, 0, 0], .13 * s); const m = L.light ? hex('#d9b48a') : hex('#e6c69c'); g.seg(X, Y, X + dx, Y + dy, 46, mul(m, .62)); g.seg(X - 5, Y - 2, X + dx - 5, Y + dy, 34, m); g.seg(X - 12, Y - 6, X + dx - 12, Y + dy, 7, [1, 1, 1], .28); }
    /* la cuenta: los botes de partida y, al final, el color que sale */
    const P = this.P, n = P.length, w = 118, yy = y0 + this.R0 + 165, xx = -(n * w) / 2; P.forEach((c, i) => { const s = backOut((this.t - .15 - i * .1) / .5), r = lerp(26, 46, clamp(this.pr[i] * n * .5)) * Math.max(0, s); g.shadow(xx + i * w, yy, r, .3); g.ball(xx + i * w, yy, r, c); if (i) g.txt('+', xx + (i - .5) * w, yy, 34, L.ink, .75 * clamp(s)); });
    const s = clamp((this.t - .5) / .4), X2 = xx + n * w; g.box(X2 - w / 2, yy - 6, 26, 6, 0, 3, L.ink, .75 * s); g.box(X2 - w / 2, yy + 6, 26, 6, 0, 3, L.ink, .75 * s); const r2 = 50 * s; if (this.fin) { const a = backOut((this.t - this.fin) / .6); g.shadow(X2, yy, r2, .3); g.ball(X2, yy, r2 * a, this.meC); g.ring(X2, yy, r2 + 60 * z, 6 * (1 - z), this.meC, 1 - z); } else { g.ring(X2, yy, r2 - 4, 5, L.ink, .6); g.txt('?', X2, yy, 46 * s, L.ink, .8); }
  }
};

/* ===== Arena cortada: cada vuelta más cortes; las piezas se separan, vuelven a juntarse y al final se deshace todo ===== */
const recorta = (P, a, b, c) => { const o = []; for (let i = 0; i < P.length; i++) { const p = P[i], q = P[(i + 1) % P.length], d = p[0] * a + p[1] * b - c, e = q[0] * a + q[1] * b - c; if (d <= 0) o.push(p); if ((d < 0 && e > 0) || (d > 0 && e < 0)) { const t = d / (d - e); o.push([p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]); } } return o; };
SCENES.corte = class extends Calma {
  init() {
    const { R, L } = this, F = this.form = this.o('form', () => R.i(0, 4)), nb = this.nb = this.o('nb', () => R.i(4, 7)); this.orden = R.shuffle([0, 1, 2, 3, 4]); this.v = this.o('v', () => 1); this.h0 = R.n(); this.ob = R.i(0, 2);
    const S = [[2, 1], [2, 2], [4, 3], [6, 6], [9, 9]], du = [1, 1.6, 2.7, 3.6, 4.6]; let t = .7; this.rd = S.map(([a, b], i) => {
      const f = this.O.form != null ? F : this.orden[i], cy = L.cat, cols = Array.from({ length: nb }, (_, j) => L.ramp.cy(this.h0 + i * .19 + j / nb)), P = this.silueta(f), l = [], n = a + b - 2; for (let j = 1; j < a; j++) l.push([0, j]); for (let j = 1; j < b; j++) l.push([1, j]); if (i === 2 && R.chance(.5)) l.reverse();
      const T0 = t, d = du[i] / this.v, k = d / n, C = l.map((c, j) => ({ e: c[0], j: c[1], t: T0 + (n < 2 ? .25 : j * k), d: clamp(k * .92, .15, .62) })), t1 = T0 + d + (n < 2 ? .1 : 0), t2 = t1 + (i < 4 ? 1.25 : .9); t = t2 + (i < 4 ? .55 : 0); return this.piezas({ P, a, b, C, T0: T0 - .5, t1, t2, t3: t, cols });
    }); this.k = 0; this.nc = 0; this.motas = 0;
  }
  silueta(f) { const p = [], r = 370; if (f === 0) for (let q = 0; q < 4; q++) for (let i = 0; i <= 6; i++) { const a = q * PI / 2 + i / 6 * PI / 2, m = 300; p.push([(q === 0 || q === 3 ? m : -m) + Math.cos(a) * 60, (q < 2 ? m : -m) + Math.sin(a) * 60]); } else if (f === 1) for (let i = 0; i < 64; i++) p.push([Math.cos(i / 64 * TAU) * r, Math.sin(i / 64 * TAU) * r]); else { const n = [0, 0, 6, 8, 4][f], R0 = [0, 0, 395, 385, 440][f], a0 = f === 3 ? PI / 8 : f === 2 ? PI / 6 : 0; for (let i = 0; i < n; i++) p.push([Math.cos(a0 + i / n * TAU) * R0, Math.sin(a0 + i / n * TAU) * R0]); } return p; }
  piezas(r) {
    const { R, nb } = this; let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (const [x, y] of r.P) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); } Object.assign(r, { x0, x1, y0, y1 }); const w = (x1 - x0) / r.a, h = (y1 - y0) / r.b, ob = this.ob; r.pz = [];
    for (let j = r.b - 1; j >= 0; j--) for (let i = 0; i < r.a; i++) {
      let Q = r.P; for (const [a, b, c] of [[1, 0, x0 + (i + 1) * w], [-1, 0, -(x0 + i * w)], [0, 1, y0 + (j + 1) * h], [0, -1, -(y0 + j * h)]]) Q = Q.length ? recorta(Q, a, b, c) : Q; if (Q.length < 3) continue; let ar = 0, cx = 0, cy = 0; for (let q = 0; q < Q.length; q++) { const p = Q[q], s = Q[(q + 1) % Q.length]; ar += p[0] * s[1] - s[0] * p[1]; cx += p[0]; cy += p[1]; } if (Math.abs(ar) < 60) continue; cx /= Q.length; cy /= Q.length;
      const ba = []; for (let q = 0; q < nb; q++) { const f = u => ob === 0 ? [0, 1, y0 + (y1 - y0) * u] : ob === 1 ? [.35, .937, lerp(y0, y1, u) * 1.06 + 0] : [-.35, .937, lerp(y0, y1, u) * 1.06]; let V = Q; if (q < nb - 1) V = recorta(V, ...f((q + 1) / nb)); if (q) { const [a, b, c] = f(q / nb); V = V.length ? recorta(V, -a, -b, -c) : V; } if (V.length > 2) ba.push([V.map(p => p[0]), V.map(p => p[1]), q, V.map((p, i) => { const s = V[(i + 1) % V.length]; return borde(Q, (p[0] + s[0]) / 2, (p[1] + s[1]) / 2); })]); }
      r.pz.push({ i, j, Q, cx, cy, ba, m: [], vx: R.r(-150, 150), vy: R.r(-420, -120), va: R.r(-3, 3), t: (1 - (cy - y0) / (y1 - y0)) * .75 + R.r(.12) });
    }
    /* granos: cada uno va pegado a su trozo */
    const n = 900; for (let q = 0; q < n; q++) { const x = R.r(x0, x1), y = R.r(y0, y1), i = Math.floor((x - x0) / w), j = Math.floor((y - y0) / h), p = r.pz.find(p => p.i === i && p.j === j), s = R.r(1.5, 3.6), b = R.chance(.5); if (p && dentro(p.Q, x, y, s)) p.m.push(x, y, s, b ? 1 : 0); } return r;
  }
  /* cuánto se ha abierto cada corte */
  hueco(r, e, j, t) { const c = r.C.find(c => c.e === e && c.j === j); return c ? smooth(c.t + c.d * .35, c.t + c.d + .12, t) : 0; }
  update() {
    const t = this.t, r = this.rd[this.k]; this.heat = this.k / 5; if (this.fin) return; while (this.nc < r.C.length && t >= r.C[this.nc].t) { this.suena('corte', .75, (this.nc / r.C.length - .5), .85 + .07 * this.k + .02 * this.nc); this.nc++; }
    if (this.k === 4 && t > r.t2) { this.acaba(2.3); this.cae = t; return; } if (!r.j && t > r.t2 + .33 && this.k < 4) { r.j = 1; this.suena('clic', .8); } if (t > r.t3 && this.k < 4) { this.k++; this.nc = 0; }
  }
  render(g) {
    const { L } = this, t = this.td(g), r = this.rd[this.k], k = this.k; this.cam(g, 0, 20); const e = backOut((t - r.T0) / .5), sz = clamp(e, 0, 1.2) * (k < 4 ? 1 - easeIn((t - r.t3 + .16) / .16) : 1); if (sz <= .01) return;
    const ab = k === 4 ? 10 : [40, 34, 26, 17, 11][k], se = smooth(r.t1, r.t1 + .45, t) * (k < 4 ? 1 - easeIO((t - r.t2) / .42) : 1), ce = k < 4 ? 1 - easeIO((t - r.t2) / .42) : 1, G = lerp(5, ab, se) * ce, ax = new Float32Array(r.a), ay = new Float32Array(r.b); for (let i = 1; i < r.a; i++) ax[i] = ax[i - 1] + this.hueco(r, 0, i, t) * G; for (let i = 1; i < r.b; i++) ay[i] = ay[i - 1] + this.hueco(r, 1, i, t) * G; const mx = ax[r.a - 1] / 2, my = ay[r.b - 1] / 2, D = 54, n = r.pz.length;
    if (L.light && !this.cae) g.put(26, 60, 640 * sz, 560 * sz, 1, 0, 3, 1, L.ink, .3, 1.2, 0, 0, 0);
    for (const p of r.pz) {
      let ox = ax[p.i] - mx, oy = ay[p.j] - my, a = 0; if (this.cae) { const q = t - this.cae - p.t; if (q > 0) { ox += p.vx * q; oy += p.vy * q + 1500 * q * q; a = p.va * q; } } const c = Math.cos(a), s = Math.sin(a), X = (x, y) => ((x - p.cx) * c - (y - p.cy) * s + p.cx + ox) * sz, Y = (x, y) => ((x - p.cx) * s + (y - p.cy) * c + p.cy + oy) * sz; if (Y(p.cx, p.cy) > 1150) continue;
      /* canto de arriba y de la derecha, por bandas */
      const dx = D * .62 * sz, dy = -D * .62 * sz; for (const [xs, ys, q, bo] of p.ba) { const m = xs.length, co = r.cols[q]; for (let i = 0; i < m; i++) { if (!bo[i]) continue; const j = (i + 1) % m, xa = X(xs[i], ys[i]), ya = Y(xs[i], ys[i]), xb = X(xs[j], ys[j]), yb = Y(xs[j], ys[j]), nx = yb - ya, ny = xa - xb; if (nx * dx + ny * dy <= .01) continue; const l = Math.hypot(nx, ny) || 1, up = clamp(-ny / l), z = lerp(.52, 1.22, up); g.quad(xa, ya, xb, yb, xb + dx, yb + dy, xa + dx, ya + dy, mul(co, z), 1, 0, mul(co, z * .86)); } }
      for (const [xs, ys, q] of p.ba) { const m = xs.length, co = r.cols[q], A = [], B = []; for (let i = 0; i < m; i++) { A.push(X(xs[i], ys[i])); B.push(Y(xs[i], ys[i])); } g.poly(A, B, m, co); }
      const m = p.m; for (let i = 0; i < m.length; i += 4) g.disc(X(m[i], m[i + 1]), Y(m[i], m[i + 1]), m[i + 2] * sz, m[i + 3] ? [1, 1, 1] : [0, 0, 0], m[i + 3] ? .30 : .15);
    }
    /* la cuchilla */
    for (const c of r.C) {
      const q = (t - c.t) / c.d; if (q < -.35 || q > 1.5) continue; const w = (r.x1 - r.x0) / r.a, h = (r.y1 - r.y0) / r.b, F = 760, ho = c.e === 1, p = ho ? r.y0 + c.j * h + ay[c.j - 1] - my + G * .5 * this.hueco(r, 1, c.j, t) : r.x0 + c.j * w + ax[c.j - 1] - mx + G * .5 * this.hueco(r, 0, c.j, t), u = q < 0 ? 0 : q < 1 ? lerp(q, easeIO(q), .4) : 1 - easeIO((q - 1) / .5) * 1.1, al = q < 0 ? smooth(-.35, 0, q) : 1, z = lerp(-1500, -70, u);
      const st = L.light ? hex('#8d97a5') : hex('#c9d3e0'), hi = [1, 1, 1], P4 = (x0, y0, x1, y1, c, a = 1) => ho ? g.box(-(y0 + y1) / 2, p + (x0 + x1) / 2, y1 - y0, x1 - x0, 0, 5, c, a) : g.box(p + (x0 + x1) / 2, (y0 + y1) / 2, x1 - x0, y1 - y0, 0, 5, c, a); P4(-13, z - F, 13, z + 470, mul(st, .62), al); P4(-13, z - F, 1, z + 470, st, al); P4(-13, z - F, -7, z + 470, hi, al * .9); P4(-19, z - F - 200, 19, z - F + 760 * .35, mul(st, .45), al);
    }
    this.fx.draw(g);
  }
};
const borde = (Q, x, y) => { for (let i = 0; i < Q.length; i++) { const p = Q[i], q = Q[(i + 1) % Q.length], l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1; if (Math.abs((q[0] - p[0]) * (y - p[1]) - (q[1] - p[1]) * (x - p[0])) / l < .05) return true; } return false; };
function dentro(Q, x, y, m = 0) { let s = 0; for (let i = 0; i < Q.length; i++) { const p = Q[i], q = Q[(i + 1) % Q.length], l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, d = ((q[0] - p[0]) * (y - p[1]) - (q[1] - p[1]) * (x - p[0])) / l; if (Math.abs(d) < m) return false; if (!s) s = Math.sign(d); else if (Math.sign(d) !== s) return false; } return true; }

/* ===== Limpieza a presión: el chorro va descubriendo el suelo de colores; queda una mancha rebelde para el final ===== */
SCENES.limpia = class extends Calma {
  init() {
    const { R, L } = this, w = this.w = 930, h = this.h = 1364, s = 5, gw = this.gw = w / s, gh = this.gh = Math.ceil(h / s), D = this.D = new Uint8Array(gw * gh * 4), m = this.m = new Float32Array(gw * gh).fill(1), pat = this.pat = this.o('pat', () => R.i(0, 4)), ru = this.o('ruta', () => R.i(0, 2)); this.s = s; this.v = this.o('v', () => 1); this.y0 = 10;
    const B = hex(R.pick(['#5a4a3a', '#4c4a3f', '#4a4f3c', '#57483f', '#3f4640'])), bs = B.map(x => l2s(x) * 255), a = R.r(99), b = R.r(99); for (let j = 0, i = 0; j < gh; j++) for (let x = 0; x < gw; x++, i++) { const n = nube(x * .04 + a, j * .04 + b), z = .72 + n * .5 + R.r(-.07, .07); for (let q = 0; q < 3; q++) D[i * 4 + q] = clamp(bs[q] * z, 0, 255); D[i * 4 + 3] = 255; }
    /* recorrido: por filas, por columnas o en espiral hacia dentro */
    const P = [], aw = this.aw = 124, hw = w / 2, hh = h / 2; if (ru === 2) { let x0 = -hw + 56, x1 = hw - 56, y0 = -hh + 56, y1 = hh - 56; const q = 112; P.push([x0, y0]); while (x1 >= x0 - 1 && y1 >= y0 - 1) { P.push([x1, y0], [x1, y1], [x0, y1]); y0 += q; if (y0 > y1) break; P.push([x0, y0]); x0 += q; x1 -= q; y1 -= q; if (x1 < x0) { if (x1 + q > x0 - 1) P.push([(x0 + x1) / 2, y0], [(x0 + x1) / 2, y1]); break; } P.push([x0, y0]); } } else { const v = ru === 1, A = v ? hh : hw, C = v ? hw : hh, n = Math.ceil(2 * C / 112), k = 2 * C / n; for (let i = 0; i < n; i++) { const y = -C + (i + .5) * k, l = i % 2 ? [[A + 26, y], [-A - 26, y]] : [[-A - 26, y], [A + 26, y]]; for (const [p, q] of l) P.push(v ? [q, p] : [p, q]); } }
    this.P = P; this.ac = [0]; for (let i = 1; i < P.length; i++) this.ac.push(this.ac[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1])); this.largo = this.ac[P.length - 1]; this.T = R.r(23, 26) / this.v; this.d = 0; this.nt = 0; this.pos = P[0].slice(); this.dir = [1, 0]; this.mx = R.r(-hw * .5, hw * .5); this.my = R.r(-hh * .5, hh * .45); this.mr = 62; this.md = [];
    for (let i = 0; i < gw * gh; i++) { const X = (i % gw + .5) * s - hw, Y = (Math.floor(i / gw) + .5) * s - hh, q = Math.hypot(X - this.mx, Y - this.my), a = Math.atan2(Y - this.my, X - this.mx), z = this.mr * (1 + .16 * Math.sin(a * 3 + 1) + .1 * Math.sin(a * 5)); if (q < z) this.md.push([i, q / z]); } for (const [i] of this.md) for (let q = 0; q < 3; q++) D[i * 4 + q] *= .62;
    /* dibujo de debajo, con simetría */
    this.cu = []; const nx = this.nx = R.pick([4, 6]), ny = Math.round(nx * h / w), ts = this.ts = w / nx; this.ny = ny; this.th = h / ny; this.co = R.shuffle([0, 1, 2, 3, 4]); for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const I = Math.min(i, nx - 1 - i), J = Math.min(j, ny - 1 - j); this.cu.push([i, j, I, J]); } this.q = 0; this.br = -1;
  }
  borra(x, y, x2, y2, rad) {
    const { gw, gh, s, m, D, w, h } = this, ax = (x + w / 2) / s, ay = (y + h / 2) / s, bx = (x2 + w / 2) / s, by = (y2 + h / 2) / s, r = rad / s + 1.8, vx = bx - ax, vy = by - ay, l2 = vx * vx + vy * vy || 1e-6; for (let j = Math.max(0, Math.floor(Math.min(ay, by) - r - 2)); j <= Math.min(gh - 1, Math.max(ay, by) + r + 2); j++) for (let i = Math.max(0, Math.floor(Math.min(ax, bx) - r - 2)); i <= Math.min(gw - 1, Math.max(ax, bx) + r + 2); i++) { const u = clamp(((i - ax) * vx + (j - ay) * vy) / l2), d = Math.max(Math.abs(i - ax - vx * u), Math.abs(j - ay - vy * u)) + .7 * Math.sin(i * .9) * Math.cos(j * .8), z = clamp(d - r + 1.5, 0, 1), p = j * gw + i; if (z < m[p]) m[p] = z; }
    for (const [i, d] of this.md) { const z = this.q2 ? clamp((1.05 - this.lim - d) * 6) : 1; m[i] = Math.max(m[i], z); }
  }
  update(dt) {
    if (this.fin) return; const t = this.t, u = clamp((t - .7) / this.T); this.heat = u * .7; const { P, ac } = this; let [x, y] = this.pos; const ox = x, oy = y;
    if (u < 1) { const d = this.d = u * this.largo; let i = this.i || 1; while (i < ac.length - 1 && ac[i] < d) i++; this.i = i; const k = clamp((d - ac[i - 1]) / Math.max(1e-6, ac[i] - ac[i - 1])); x = lerp(P[i - 1][0], P[i][0], k); y = lerp(P[i - 1][1], P[i][1], k); this.dir = [P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]]; if (t > .7) { this.lim = 0; this.borra(ox, oy, x, y, this.aw / 2); } }
    else { if (!this.q2) { this.q2 = t; this.p0 = [x, y]; this.lim = 0; } const q = t - this.q2, k = easeIO((q - .25) / .9); x = lerp(this.p0[0], this.mx, k); y = lerp(this.p0[1], this.my, k); const c = clamp((q - 1.25) / 1.7); this.lim = easeIO(c) * 1.1; this.toca = q > 1.15; if (this.toca) { x += Math.cos(q * 9) * 24 * (1 - c); y += Math.sin(q * 11) * 24 * (1 - c); for (const [i, d] of this.md) this.m[i] = Math.min(this.m[i], clamp((1.05 - this.lim - d) * 6)); } if (c >= 1) { this.m.fill(0); this.acaba(3); return; } }
    this.pos = [x, y]; const on = this.on = (u > 0 && u < 1) || this.toca; if (on) { this.nt += dt; if (this.nt > (this.S.asmr ? .12 : .23)) { this.nt = 0; this.suena('agua', .5, x / 600, .9 + .15 * Math.sin(t * 3)); } if (this.R.chance(.55)) { const a = this.R.r(TAU), v = this.R.r(120, 420), o = this.fx.add(0, x + this.R.r(-40, 40), y + this.y0 + this.R.r(-40, 40), Math.cos(a) * v, Math.sin(a) * v, this.R.r(2.5, 6), 0, 0, 0, [.85, .95, 1], this.R.r(.18, .4), 0, 3); if (o) o.agua = 1; } }
  }
  suelo(g) {
    const { L, ts, th, pat, co } = this, C = k => L.stops[co[mod(k, 5)] % L.stops.length], cu = (x, y, r, a0, c) => { const X = [x], Y = [y]; for (let i = 0; i <= 14; i++) { const a = a0 + i / 14 * PI / 2; X.push(x + Math.cos(a) * r); Y.push(y + Math.sin(a) * r * th / ts); } g.poly(X, Y, 16, c, 1, c, x, y); };
    for (const [i, j, I, J] of this.cu) {
      const x = -this.w / 2 + (i + .5) * ts, y = -this.h / 2 + (j + .5) * th + this.y0, a = ts / 2, b = th / 2, k = I * 2 + J, fx = i === I ? 1 : -1, fy = j === J ? 1 : -1; g.box(x, y, ts + 1, th + 1, 0, 0, C(k));
      if (pat === 0) { const s = (I + J) % 2 ? 1 : -1, X = x - a * fx * s, Y = y - b * fy; const q = [[1, 1, 0], [-1, 1, PI / 2], [-1, -1, PI], [1, -1, -PI / 2]].find(o => o[0] === fx * s && o[1] === fy)[2]; cu(X, Y, ts, q, C(k + 1)); cu(X, Y, ts * .66, q, C(k + 2)); cu(X, Y, ts * .33, q, C(k + 3)); }
      else if (pat === 1) { for (let q = 0; q < 4; q++) { const n = q * PI / 2 + PI / 4; g.petal(x + Math.cos(n) * a * .7, y + Math.sin(n) * b * .7, ts * .70, ts * .36, n + PI / 2, C(k + 1 + q % 2)); } g.disc(x, y, ts * .13, C(k + 3)); }
      else if (pat === 2) { for (let q = 1; q < 4; q++) g.box(x, y, ts * (1 - q * .27), th * (1 - q * .27), 0, 4, C(k + q)); }
      else if (pat === 3) { g.tria(x - a, y - b, x + a, y - b, x, y, C(k + 1)); g.tria(x - a, y + b, x + a, y + b, x, y, C(k + 1)); g.tria(x - a, y - b, x - a, y + b, x, y, C(k + 2)); g.gon(x, y, a * .55, 4, 2, 0, C(k + 3)); }
      else { g.disc(x, y, a * .96, C(k + 1)); g.disc(x, y, a * .66, C(k + 2)); g.disc(x, y, a * .34, C(k + 3)); }
    }
  }
  render(g) {
    const { L, m, D, w, h, y0 } = this, t = this.td(g), e = this.in(.5), z = this.fin ? t - this.fin : -1; this.cam(g, 0, 0, lerp(.95, 1, e) + (z > 0 ? .02 * Math.sin(clamp(z / .8) * PI) : 0)); g.box(0, y0, w + 40, h + 40, 0, 34, L.light ? [1, 1, 1] : mixL(L.bg1, L.ink, .2)); this.suelo(g);
    if (z < 0) { for (let i = 0; i < m.length; i++) D[i * 4 + 3] = 255 * m[i]; g.grid(D, this.gw, this.gh, 0, y0, w + 5, this.gh * this.s + 5, { soft: true }); } else { const q = clamp(z / 1.1), x = lerp(-w, w, q); for (let i = 0; i < 2; i++) { const a = Math.max(-w / 2, x + i * 130 - 60), b = Math.min(w / 2, x + i * 130 + (i ? 0 : 60)); const c = v => clamp(v, -w / 2, w / 2); g.quad(c(a + 170), y0 - h / 2, c(b + 170), y0 - h / 2, c(b - 170), y0 + h / 2, c(a - 170), y0 + h / 2, [1, 1, 1], .30 * Math.sin(q * PI)); } }
    g.ring(0, 0, 1, 0, L.ink, 0); this.fx.draw(g); if (z > .5) return;
    /* pistola y abanico de agua */
    const [x, y] = this.pos, Y = y + y0, sa = z > 0 ? easeIn(z / .5) * 900 : 0, en = (1 - easeOut((t - .1) / .6)) * 900, nx = x * .8 + 210 + sa + en, ny = Y + 330 + sa * .5 + en * .6, d = this.dir, ho = Math.abs(d[0]) >= Math.abs(d[1]), aw = this.aw / 2, dx = this.toca ? 40 : ho ? 12 : aw, dy = this.toca ? 40 : ho ? aw : 12;
    if (this.on) { const f = .5 + .06 * Math.sin(t * 70), c = [.9, .97, 1], px = ho && !this.toca ? 0 : dx, py = ho && !this.toca ? dy : 0, ux = this.toca ? 32 : px, uy = this.toca ? -24 : -py, a = [x - ux, Y - uy], b = [x + ux, Y + uy]; g.tri(nx, ny, a[0], a[1], b[0], b[1], c, f * .55); g.tri(nx, ny, lerp(a[0], b[0], .28), lerp(a[1], b[1], .28), lerp(a[0], b[0], .72), lerp(a[1], b[1], .72), c, f * .5); g.box(x, Y, dx * 2 + 14, dy * 2 + 6, 0, 13, [1, 1, 1], .55); g.box(x, Y, Math.max(10, dx * 2 - 10), Math.max(10, dy * 2 - 10), 0, 8, [1, 1, 1], .5); }
    const ax = nx - x, ay = ny - Y, l = Math.hypot(ax, ay) || 1, vx = ax / l, vy = ay / l; g.seg(nx + 14, ny + 26, nx + vx * 700, ny + vy * 700 + 26, 34, [0, 0, 0], .2); g.seg(nx + vx * 60, ny + vy * 60, nx + vx * 900, ny + vy * 900, 30, hex('#2b2f36')); g.seg(nx + vx * 60 - 6, ny + vy * 60 - 4, nx + vx * 900 - 6, ny + vy * 900 - 4, 7, [1, 1, 1], .25); g.seg(nx, ny, nx + vx * 60, ny + vy * 60, 24, hex('#ffc21a')); g.seg(nx + vx * 250, ny + vy * 250, nx + vx * 900, ny + vy * 900, 62, hex('#ffc21a')); g.seg(nx + vx * 250 - 12, ny + vy * 250 - 8, nx + vx * 900 - 12, ny + vy * 900 - 8, 12, [1, 1, 1], .35);
  }
};

/* ===== Mil cuentas: cada fila va a su paso y todas vuelven a coincidir en el último instante ===== */
SCENES.cuentas = class extends Calma {
  init() {
    const { R } = this; this.v = this.o('v', () => R.i(0, 2)); const v = this.v, N = this.N = this.o('N', () => v === 2 ? 26 : 32), M = this.M = v === 2 ? 40 : 32, w = R.i(0, 3), k = R.i(3, 5); this.T = R.r(28, 31); this.sg = R.sign(); this.h0 = R.n(); this.cm = R.i(0, 2); this.t0 = .7; this.pe = R.pick([4, 5, 5]); if (this.cm === 2 && v === 0) this.gr = 4; const m = this.gr || 1;
    /* pasos de cada fila en huecos enteros: por eso al final cada cuenta vuelve a caer en una línea */
    this.f = Array.from({ length: N }, (_, i) => v === 1 ? 8 + i : v === 2 ? (M / this.pe) * (i + 1) * (this.pe === 4 ? .5 : 1) * (w % 2 ? 1 : i % 2 ? -.5 : .5) * 1 : w === 0 ? k * i / m * m : w === 1 ? (i % 2 ? -1 : 1) * Math.ceil((i + 1) * 1.6) : w === 2 ? Math.round(i * (N - 1 - i) / 2.6) : Math.round(i * i / 7)).map(x => v === 1 ? x : v === 2 ? Math.round(x / (M / this.pe)) * (M / this.pe) : Math.round(x / m) * m); this.nt = 0; this.p = 0;
    this.hitos = []; for (const q of [2, 3, 4, 5, 6]) for (let p = 1; p < q; p++) if (!this.hitos.some(h => Math.abs(h[0] - p / q) < .001)) this.hitos.push([p / q, q]); this.hitos.sort((a, b) => a[0] - b[0]);
  }
  /* avance de 0 a 1: arranca y frena con suavidad, así se ve llegar el encaje */
  av(t) { const x = clamp((t - this.t0) / this.T), e = .16; return x < e ? x * x / (2 * e * (1 - e)) : x > 1 - e ? 1 - (1 - x) * (1 - x) / (2 * e * (1 - e)) : (x - e / 2) / (1 - e); }
  update() {
    const u = this.u = this.av(this.t); this.heat = u * .6; if (this.fin) return; const c = Math.floor(u * 96); if (c !== this.nt) { this.nt = c; const q = c % 16, s = q < 8 ? q : 16 - q; if (this.S.asmr) this.S.step(s + (u > .5 ? 2 : 0), .45, Math.sin(c) * .6); else this.S.next(.5, Math.sin(c) * .6); } while (this.hitos[this.p] && u >= this.hitos[this.p][0]) { this.pul = this.t; this.pf = 1 / this.hitos[this.p][1]; this.p++; } if (u >= 1) this.acaba(3);
  }
  render(g) {
    const { L, N, M, f, v, cm } = this, t = this.td(g), u = this.av(t), e = t / .9, z = this.fin ? t - this.fin : -1, pu = this.pul ? Math.exp(-(t - this.pul) * 4) * this.pf : 0; this.cam(g, 0, v === 1 ? 0 : -20, 1 + (z > 0 ? .05 * smooth(0, 1.5, z) : 0)); if (v !== 1) g.glow(0, 0, 560, L.ramp.cy(this.h0 + .5), .10 + pu * .1);
    for (let i = 0; i < N; i++) {
      const q = i / (N - 1), en = backOut(clamp(e * 1.6 - q * .7)), on = z > 0 ? Math.exp(-Math.pow((z * 1.5 - q) / .12, 2)) : 0; if (en <= 0) continue; const luz = c => on > .05 ? mixL(c, [1, 1, 1], on * .55) : c;
      if (v !== 1) { const r = lerp(v === 2 ? 74 : 66, v === 2 ? 430 : 490, q) * lerp(.9, 1, en), a0 = this.sg * u * f[i] * TAU / M, b = Math.min(TAU * r / M * .44, lerp(6, 13.5, q)) * en * (1 + on * .3); for (let j = 0; j < M; j++) { const a = j / M * TAU, A = a + a0 - PI / 2, k = v === 2 ? r * (1 + .15 * Math.cos(this.pe * a)) : r; g.ball(Math.cos(A) * k, Math.sin(A) * k, b, luz(cm === 0 ? L.ramp.at(q) : cm === 1 ? L.ramp.cy(this.h0 + q * .8 - t * .03) : L.cat(v === 2 ? i : j % 4))); } }
      else { const x = lerp(-486, 486, q), b = Math.min(486 / N * .88, 17) * en * (1 + on * .3), dy = Math.sin(u * f[i] * TAU) * 190; for (let j = 0; j < M; j++) { const w = j / (M - 1); g.ball(x, lerp(-540, 540, w) + dy, b, luz(cm === 0 ? L.ramp.at(q) : cm === 1 ? L.ramp.at(w) : L.cat(Math.floor(j / 4)))); } }
    }
  }
};

/* ===== Bola entre cuchillas: baja por filtros cada vez más finos, sale en tiras y se vuelve a juntar entera ===== */
SCENES.rejilla = class extends Calma {
  init() {
    const { R, L } = this, n = this.n = this.o('n', () => R.i(8, 10)), S = [1, 2, 3, 4, 5, 7, 9, 12, 15, 19, 24, 30].slice(0, n); this.r = 262; this.D = 960; this.v = this.o('v', () => 1); this.h0 = R.n(); this.y = -this.D * .62; this.vy = 0;
    this.E = S.map((k, i) => { const y = i * this.D, m = k + 1, nx = L.cat(i + 1); return { y, k, m, c: Array.from({ length: m }, (_, j) => m < 3 ? L.cat(i + j * 2 + 1) : i % 3 === 2 ? L.ramp.at(Math.abs(j / (m - 1) * 2 - 1)) : i % 3 ? L.ramp.at(j / (m - 1)) : L.cat(i + j)) }; }); this.c0 = L.cat(0); this.pi = 0; this.un = 0; this.yf = (n - 1) * this.D + this.D * 1.02; this.lo = [];
  }
  /* separación de las tiras a la altura q por debajo de una cuchilla */
  sep(q) { return smooth(-26, 34, q) * (1 - smooth(400, 610, q)); }
  update(dt) {
    if (this.fin) return; const { E, D, r } = this, t = this.t; let v = 520; const i = Math.round(this.y / D), q = this.y - i * D; if (i >= 0 && i < E.length) v = lerp(820, 270, Math.exp(-Math.pow((q + 20) / 260, 4))); if (this.y > (E.length - 1) * D + 420) v = Math.max(26, (this.yf - this.y) * 3.2); v *= this.v; this.vy += (v - this.vy) * (1 - Math.exp(-dt * 7)); this.y = Math.min(this.yf, this.y + this.vy * dt); this.heat = clamp(this.y / this.yf) * .8;
    const e = E[this.pi]; if (e && this.y + r > e.y) { this.pi++; this.nq = e.k; this.suena('corte', .7, 0, .9 + this.pi * .04); this.li = e; this.ln = 0; } if (this.li) { const w = (this.y + r - this.li.y) / (2 * r), n = Math.min(3, this.li.k); if (this.ln < n && w > (this.ln + 1) / (n + 1)) { this.ln++; if (!this.S.asmr) this.S.next(.5); } } const u = E[this.un]; if (u && this.y - r > u.y + 595) { this.un++; this.suena('clic', .8, 0, .9 + this.un * .05); this.cl = t; } if (this.y >= this.yf - 1) { this.suena('clic', 1); this.acaba(2.8); }
  }
  bola(g, y0) {
    const { r, E, D, L } = this, NF = 46;
    /* tramos de bola según qué filtro manda en cada altura */
    let nx = E.findIndex(e => e.y > y0 - r); if (nx < 0) nx = E.length; const act = nx < E.length && E[nx].y < y0 + r + 30 ? E[nx] : null, ant = nx > 0 ? E[nx - 1] : null, luzB = (x, y, c) => { const X = x / r, Y = y / r, Z = Math.sqrt(Math.max(0, 1 - X * X - Y * Y)), f = -X * .40 - Y * .62 + Z * .675, k = L.shade > .3 ? .56 + .62 * smooth(-.6, 1, f) : .9 + .14 * f, s = Math.pow(Math.max(0, -X * .35 - Y * .54 + Z * .765), 24) * .42; return [c[0] * k + s, c[1] * k + s, c[2] * k + s]; };
    const trozo = (e, ya, yb, cols, m) => {      // tiras de e entre las alturas ya..yb de la bola
      if (yb - ya < .5) return; const a0 = Math.max(-r, ya), b0 = Math.min(r, yb), n = Math.max(3, Math.ceil((b0 - a0) / (2 * r) * NF)), ho = m > 14 ? 9 : m > 8 ? 13 : m > 4 ? 24 : 42;
      for (let j = 0; j < m; j++) {
        const xa = -r + 2 * r * j / m, xb = -r + 2 * r * (j + 1) / m, sub = Math.max(1, Math.ceil(26 / m)), c = cols[j]; let prev = -1; const ri = [], ld = [];
        g.room((n + 1) * (sub + 1), n * sub * 6);
        for (let i = 0; i <= n; i++) { const y = a0 + (b0 - a0) * i / n, H = Math.sqrt(Math.max(0, r * r - y * y)), p = clamp(xa, -H, H), q = clamp(xb, -H, H), s = e ? this.sep(y0 + y - e.y) : 0, G = m < 2 ? 0 : s * ho, ox = (j - (m - 1) / 2) * G, dg = q - p > .6; let k = -1; for (let l = 0; l <= sub; l++) { const x = lerp(p, q, l / sub), v = g.vert(x + ox, y0 + y, luzB(x, y, c), 1, 0, 0, 0); if (l === 0) k = v; } if (prev >= 0) for (let l = 0; l < sub; l++) { const X = g.xa, A = prev + l, B = k + l; X[g.nx++] = A; X[g.nx++] = A + 1; X[g.nx++] = B; X[g.nx++] = B; X[g.nx++] = A + 1; X[g.nx++] = B + 1; } prev = k; if (dg) { ri.push([p + ox, y0 + y, luzB(p, y, c)]); ld.push([q + ox, y0 + y, luzB(q, y, c)]); } }
        for (const l of [ri, ld]) { if (l.length < 2) continue; g.rb(); for (const [x, y, c] of l) g.rp(x, y, 1.6, c); g.re(); }
      }
    };
    const y1 = act ? act.y - y0 : r, cA = ant ? ant.c : [this.c0], mA = ant ? ant.m : 1; trozo(ant, -r, Math.min(r, y1), cA, mA); if (act) trozo(act, y1, r, act.c, act.m);
  }
  render(g) {
    const { L, r, E, D } = this, y = this.y - this.vy * DT * (1 - g.a), z = this.fin ? this.td(g) - this.fin : -1, cy = y + 40; this.cam(g, 0, cy, 1 - (z > 0 ? 0 : 0)); const st = L.light ? hex('#7d8796') : hex('#b9c4d2'), os = mul(st, .45), K = r + 128;
    for (let q = Math.floor((cy - 1100) / 164); q < (cy + 1100) / 164; q++) for (const s of [-1, 1]) g.box(s * 470, q * 164, 8, 60, 0, 4, L.ink, .10);
    if (L.light) g.put(16, y + 60, r * 1.5, r * 1.5, 1, 0, 3, r, L.ink, .24, 1.5, 0, 0, 0); else g.glow(0, y, r * 2, L.ramp.cy(this.h0), .22);
    const marco = (e, d) => { const Y = e.y; if (Math.abs(Y - cy) > 1200) return; if (!d) { g.box(0, Y + 30, K * 2, 30, 0, 12, mul(os, .8)); return; } for (const s of [-1, 1]) { g.box(s * (K - 20), Y + 24, 74, 78, 0, 16, os); g.box(s * (K - 20), Y + 8, 52, 10, 0, 5, st, .8); } g.box(0, Y + 52, K * 2 - 60, 14, 0, 7, os); g.box(0, Y + 49, K * 2 - 60, 4, 0, 2, st, .7); };
    /* acople final: un hueco redondo en el que la bola entra justa */
    const yf = this.yf; if (Math.abs(yf - cy) < 1400) { const pc = L.light ? [1, 1, 1] : mixL(L.bg1, L.ink, .16); for (const s of [-1, 1]) { g.box(s * 440, yf, 320, 120, 0, 26, mul(pc, .8)); g.box(s * 440, yf - 6, 320, 104, 0, 24, pc); } g.disc(0, yf + 8, r + 62, mul(pc, .8)); g.disc(0, yf, r + 62, pc); g.disc(0, yf, r + 9, mixL(L.bg1, [0, 0, 0], .35)); }
    for (const e of E) marco(e, 0); this.bola(g, y);
    for (const e of E) { if (Math.abs(e.y - cy) > 1200) continue; const w = clamp(60 / e.k, 3.5, 9); for (let j = 1; j <= e.k; j++) { const x = -r + 2 * r * j / e.m; const o = (j - .5 - (e.m - 1) / 2) * 0; g.box(x + o, e.y + 14, w, 92, 0, w / 2, st); g.box(x + o - w * .22, e.y + 14, w * .34, 88, 0, 1, [1, 1, 1], .75); } marco(e, 1); }
    if (this.cl && !this.fin) { const q = (this.t - this.cl) / .4; if (q < 1) g.ring(0, y, r + 30 * easeOut(q), 5 * (1 - q), L.ink, .5 * (1 - q)); }
    if (z > 0) { const q = easeOut(z / 1.4); g.ring(0, yf, r + 9, 14, mixL(L.ramp.cy(this.h0), [1, 1, 1], .4), clamp(z * 5)); for (let i = 0; i < 3; i++) { const p = clamp(z / 1.5 - i * .16); if (p > 0) g.ring(0, yf, r + 9 + 300 * easeOut(p), 12 * (1 - p), L.ramp.cy(this.h0 + i * .2), 1 - p); } } this.fx.draw(g);
  }
};

/* ===== Encaje perfecto: cada pieza cae en su hueco, cada vez más deprisa, y la última se hace esperar ===== */
const radio = p => p.R || (p.R = Math.max(...p.xs.map((x, i) => Math.hypot(x, p.ys[i]))));
SCENES.encaja = class extends Calma {
  init() {
    const { R, L } = this, v = this.v = this.o('v', () => R.i(0, 3)), P = this.P = [], tam = this.o('n', () => R.i(0, 2)), h0 = R.n(), cm = R.i(0, 2); this.y0 = -10; const pon = (xs, ys, k) => { let cx = 0, cy = 0; for (let i = 0; i < xs.length; i++) { cx += xs[i]; cy += ys[i]; } cx /= xs.length; cy /= xs.length; P.push({ xs: xs.map(x => x - cx), ys: ys.map(y => y - cy), cx, cy, k }); };
    if (v === 0) { const nr = 3 + tam, r0 = 100, dr = (480 - r0) / nr; for (let q = 0; q < nr; q++) { const n = [6, 8, 12, 16, 16][q], a = r0 + q * dr, b = a + dr, of = q % 2 ? PI / n : 0; for (let i = 0; i < n; i++) { const xs = [], ys = [], m = 9; for (let j = 0; j <= m; j++) { const t = of + (i + j / m) / n * TAU; xs.push(Math.cos(t) * b); ys.push(Math.sin(t) * b); } for (let j = m; j >= 0; j--) { const t = of + (i + j / m) / n * TAU; xs.push(Math.cos(t) * a); ys.push(Math.sin(t) * a); } pon(xs, ys, q); } } const xs = [], ys = []; for (let i = 0; i < 40; i++) { xs.push(Math.cos(i / 40 * TAU) * r0); ys.push(Math.sin(i / 40 * TAU) * r0); } pon(xs, ys, -1); }
    else if (v === 1) { const n = 2 + tam, s = 480 / (n * 1.5 + 1) ; for (let q = -n; q <= n; q++) for (let r = Math.max(-n, -q - n); r <= Math.min(n, -q + n); r++) { const x = s * 1.5 * q, y = s * Math.sqrt(3) * (r + q / 2), xs = [], ys = []; for (let i = 0; i < 6; i++) { xs.push(x + Math.cos(i * PI / 3) * s); ys.push(y + Math.sin(i * PI / 3) * s); } pon(xs, ys, Math.max(Math.abs(q), Math.abs(r), Math.abs(q + r)) || -1); } }
    else if (v === 2) { const n = 3 + tam, s = 505 / n; for (let q = 0; q < 6; q++) { const a = q * PI / 3, u = [Math.cos(a), Math.sin(a)], w = [Math.cos(a + PI / 3), Math.sin(a + PI / 3)], p = (i, j) => [(u[0] * i + w[0] * j) * s * .98, (u[1] * i + w[1] * j) * s * .98]; for (let i = 0; i < n; i++) for (let j = 0; i + j < n; j++) { const A = [p(i, j), p(i + 1, j), p(i, j + 1)]; pon(A.map(z => z[0]), A.map(z => z[1]), i + j); if (i + j < n - 1) { const B = [p(i + 1, j), p(i + 1, j + 1), p(i, j + 1)]; pon(B.map(z => z[0]), B.map(z => z[1]), i + j + 1); } } } }
    else { const n = [5, 7, 7][tam], s = 940 / n, c = (n - 1) / 2; for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const x = (i - c) * s, y = (j - c) * s, a = s / 2, q = Math.max(Math.abs(i - c), Math.abs(j - c)); if ((i + j) % 2 && tam) { const d = (i > c) === (j > c); pon(d ? [x - a, x + a, x - a] : [x - a, x + a, x + a], [y - a, y - a, y + a], q); pon(d ? [x + a, x + a, x - a] : [x - a, x + a, x - a], d ? [y - a, y + a, y + a] : [y - a, y + a, y + a], q); } else pon([x - a, x + a, x + a, x - a], [y - a, y - a, y + a, y + a], q || -1); } }
    const km = Math.max(...P.map(p => p.k)); for (const p of P) { const d = Math.hypot(p.cx, p.cy) / 480, a = Math.atan2(p.cy, p.cx) / TAU; p.c = p.k < 0 ? L.cat(0) : cm === 0 ? L.cat(p.k + 1) : cm === 1 ? L.ramp.cy(h0 + a) : L.ramp.at(clamp(d)); p.d = d; p.an = a; }
    /* orden de llegada: de fuera adentro, girando o al azar; siempre acaba en el centro */
    const or = this.o('or', () => R.i(0, 2)); P.sort((a, b) => or === 0 ? (b.k - a.k) || (a.an - b.an) : or === 1 ? mod(a.an, 1) - mod(b.an, 1) || b.d - a.d : 0); if (or === 2) R.shuffle(P); let u = P.indexOf(P.reduce((a, b) => b.d < a.d ? b : a)); P.push(P.splice(u, 1)[0]); const N = P.length, T = clamp(12 + N * .13, 16, 23) / this.o('vel', () => 1); let t = .7, s = 0; const w = P.map((_, i) => lerp(1, .26, smooth(0, .8, i / N))); for (let i = 0; i < N - 1; i++) s += w[i];
    P.forEach((p, i) => { p.vu = i < N - 1 ? clamp(w[i] / s * T * 2.4, .42, .95) : 3.1; p.t = t; p.fin = t + p.vu; t += i < N - 2 ? w[i] / s * T : i === N - 2 ? p.vu + .45 : 0; const a = R.r(TAU), g = Math.atan2(p.cy, p.cx) + R.r(-.5, .5); p.ax = p.cx + Math.cos(g) * 1100; p.ay = p.cy + Math.sin(g) * 1100; p.gi = R.sign() * (i < N - 1 ? R.r(.6, 2) : PI * .72); }); for (let i = 1; i < N; i++) P[i].fin = Math.max(P[i].fin, P[i - 1].fin + .06); this.q = 0; { const c = L.cat(R.i(0, 4)); if (v !== 2) P[N - 1].c = c; }
  }
  update() { const { P } = this; while (this.q < P.length && this.t >= P[this.q].fin) { const p = P[this.q++]; p.on = this.t; if (this.q === P.length) { this.suena('clic', 1); this.acaba(3); this.shake(5); } else this.suena('clic', .65, p.cx / 540, .85 + .5 * this.q / P.length); } this.heat = this.q / P.length * .8; }
  pieza(g, p, x, y, a, s, k, al = 1) {
    const c = Math.cos(a) * s, d = Math.sin(a) * s, n = p.xs.length, X = [], Y = [], f = m => { for (let i = 0; i < n; i++) { X[i] = x + (p.xs[i] * c - p.ys[i] * d) * m; Y[i] = y + (p.xs[i] * d + p.ys[i] * c) * m; } }; const mr = Math.max(60, radio(p)), i1 = 1 - 5 / mr * (1 - k) * 1.4; f(i1); g.poly(X, Y, n, mul(p.c, .68), al, mul(p.c, .68), x, y); f(i1 - 11 / mr); g.poly(X, Y, n, mixL(p.c, [1, 1, 1], .10), al, p.c, x, y);
  }
  render(g) {
    const { L, P } = this, t = this.td(g), z = this.fin ? t - this.fin : -1, y0 = this.y0, e = this.in(.6), ci = z > 0 ? smooth(.05, .5, z) : 0; this.cam(g, 0, 0, lerp(.9, 1, e) * (1 + (z > 0 ? .035 * Math.sin(clamp(z / .9) * PI) : 0)));
    const ma = L.light ? [1, 1, 1] : mixL(L.bg1, L.ink, .13), hu = L.light ? mixL(L.bg1, L.ink, .20) : mixL(L.bg1, [0, 0, 0], .45); if (this.v === 2) { const X = [], Y = []; for (let i = 0; i < 6; i++) { X.push(Math.cos(i * PI / 3) * 525); Y.push(y0 + Math.sin(i * PI / 3) * 525); } g.poly(X, Y, 6, ma, e); } else if (this.v === 3) g.box(0, y0, 1000, 1000, 0, 26, ma, e); else for (const p of P) { const n = p.xs.length, X = p.xs.map(x => (x * (1 + 34 / radio(p)) + p.cx)), Y = p.ys.map(y => (y * (1 + 34 / radio(p)) + p.cy + y0)); g.poly(X, Y, n, ma, e, ma, p.cx, p.cy + y0); }
    for (const p of P) if (!p.on) { const n = p.xs.length, r = radio(p), m = 1 - 5 / r, X = p.xs.map(x => x * m + p.cx), Y = p.ys.map(y => y * m + p.cy + y0); g.poly(X, Y, n, hu, e, hu, p.cx, p.cy + y0); }
    for (const p of P) if (p.on) { const q = t - p.on, s = 1 - .05 * Math.sin(clamp(q / .22) * PI), w = z > 0 ? Math.exp(-Math.pow((z * 1.3 - p.d) / .14, 2)) : Math.exp(-q * 9) * .8, c = p.c; if (w > .02) p.c = mixL(c, [1, 1, 1], w * .5); this.pieza(g, p, p.cx, p.cy + y0, 0, s * (1 + (z > 0 ? w * .06 : 0)), ci); p.c = c; }
    const N = P.length; for (let i = N - 1; i >= this.q; i--) {
      const p = P[i]; if (t < p.t) continue; const u = clamp((t - p.t) / (p.fin - p.t)); let x, y, a, h; if (i < N - 1) { const k = easeOut(u / .82), b = easeIn((u - .72) / .28); x = lerp(p.ax, p.cx, k); y = lerp(p.ay, p.cy, k); a = p.gi * (1 - easeOut(u / .8)); h = 1 - b; }
      else { const k = easeOut(u / .3); x = lerp(p.ax, p.cx, k); y = lerp(p.ay, p.cy, k); const b = easeIO((u - .30) / .13) + easeIO((u - .47) / .13) + easeIO((u - .64) / .13); a = p.gi * (1 - b / 3); h = 1 - easeIn((u - .88) / .12); y += Math.sin(t * 3) * 6 * h; }
      const s = 1 + .26 * h, o = 34 * h; const c = p.c; p.c = [0, 0, 0]; this.pieza(g, p, x + o * .6, y + y0 + o * 1.3, a, s * .99, 0, .22); p.c = c; this.pieza(g, p, x, y + y0 - o, a, s, 0);
    }
    if (z > 0) for (let i = 0; i < 3; i++) { const q = clamp(z / 1.6 - i * .14); if (q > 0) g.ring(0, y0, 80 + 620 * easeOut(q), 14 * (1 - q), L.ramp.cy(i * .2), 1 - q); }
  }
};

/* ===== Seda: una tela cae sobre algo que no se ve y descubre su forma ===== */
const bajo = {      // distancia a cada forma, con el suelo en y = 0 y y hacia arriba
  bola: (x, y, z) => Math.hypot(x, y - .82, z) - .82,
  cubo: (x, y, z) => { const c = .88, s = .48, a = x * c + z * s, b = z * c - x * s, q = [Math.abs(a) - .52, Math.abs(y - .6) - .52, Math.abs(b) - .52]; return Math.hypot(Math.max(q[0], 0), Math.max(q[1], 0), Math.max(q[2], 0)) + Math.min(Math.max(...q), 0) - .1; },
  dona: (x, y, z) => { const c = .8, s = .6, Y = (y - .62) * c - z * s, Z = z * c + (y - .62) * s; return Math.hypot(Math.hypot(x, Z) - .72, Y) - .3; },
  trio: (x, y, z) => { let m = 9; for (let i = 0; i < 3; i++) { const a = i / 3 * TAU + .5, r = [.62, .48, .36][i]; m = Math.min(m, Math.hypot(x - Math.cos(a) * .64, y - r, z - Math.sin(a) * .64) - r); } return m; },
  cono: (x, y, z) => { const q = Math.hypot(x, z), a = .866, b = .5, h = 1.5; return Math.max((q - (h - y) * .58) * a, -y) - .06; },
  corazon: (x, y, z) => { let X = Math.abs(x) / 1.3, Z = -z / 1.3 + .6; const d = X + Z > 1 ? Math.hypot(X - .25, Z - .75) - .3536 : Math.sqrt(Math.min(X * X + (Z - 1) * (Z - 1), Math.pow(X - .5 * Math.max(X + Z, 0), 2) + Math.pow(Z - .5 * Math.max(X + Z, 0), 2))) * Math.sign(X - Z), e = d * 1.3 - .02, v = Math.abs(y - .42) - .42; return Math.hypot(Math.max(e, 0), Math.max(v, 0)) + Math.min(Math.max(e, v), 0) - .1; },
  estrella: (x, y, z) => { const a = mod(Math.atan2(x, -z), TAU / 5) - PI / 5, r = Math.hypot(x, z), e = r * Math.cos(Math.abs(a) - .0) - 0, d = (r * Math.sin(Math.abs(a)) * .55 + r * Math.cos(a) * .835) - 0, k = Math.abs(a) / (PI / 5), R1 = lerp(.58, 1.3, k), D = (r - R1) * .62, v = Math.abs(y - .42) - .42; return Math.hypot(Math.max(D, 0), Math.max(v, 0)) + Math.min(Math.max(D, v), 0) - .08; },
};
SCENES.seda = class extends Calma {
  init() {
    const { R, L } = this, n = this.n = 50, m = n * n, ro = this.o('ro', () => R.i(3, 4)), dib = this.dib = this.o('dib', () => R.i(0, 3)); this.lado = 3.7; this.dx = this.lado / (n - 1); const l = R.shuffle(['bola', 'cubo', 'dona', 'trio', 'cono']).slice(0, ro - 1); l.push(R.pick(['corazon', 'estrella', 'corazon'])); this.F = l; this.p = new Float32Array(m * 3); this.o0 = new Float32Array(m * 3); this.nr = new Float32Array(m * 3); this.gy = R.r(TAU); this.vg = R.sign() * R.r(.05, .10); this.k = 0; this.tr = 0; this.fase = 0; this.h0 = R.n(); this.or = Array.from({ length: (n - 1) * (n - 1) }, (_, i) => i); this.z = new Float32Array(this.or.length); this.nc = 0;
    for (let j = 0, i = 0; j < n; j++) for (let x = 0; x < n; x++, i++) this.plano(i, x, j, 0, this.p); this.o0.set(this.p); this.cc = []; for (let j = 0; j < n - 1; j++) for (let i = 0; i < n - 1; i++) { const u = (i + .5) / (n - 1), v = (j + .5) / (n - 1), d = Math.max(Math.abs(u - .5), Math.abs(v - .5)) * 2; this.cc.push(dib === 0 ? L.stops[Math.min(4, Math.floor(u * 10) % L.stops.length)] : dib === 1 ? (d > .9 ? L.stops[1] : d > .82 ? L.stops[2] : L.stops[0]) : dib === 2 ? L.ramp.at((u + v) / 2) : L.stops[(Math.floor(u * 8) + Math.floor(v * 8)) % 2 ? 0 : 2]); }
    /* parejas de puntos unidos por un hilo */
    this.li = []; for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const a = j * n + i; if (i < n - 1) this.li.push(a, a + 1); if (j < n - 1) this.li.push(a, a + n); if (i < n - 1 && j < n - 1) this.li.push(a, a + n + 1, a + 1, a + n); if (i < n - 2) this.li.push(a, a + 2); if (j < n - 2) this.li.push(a, a + 2 * n); if (i < n - 4 && !(i % 2)) this.li.push(a, a + 4); if (j < n - 4 && !(j % 2)) this.li.push(a, a + 4 * n); } this.ll = new Float32Array(this.li.length / 2); for (let i = 0; i < this.ll.length; i++) { const d = Math.abs(this.li[i * 2 + 1] - this.li[i * 2]); this.ll[i] = this.dx * (d === 1 || d === n ? 1 : d === 2 || d === 2 * n ? 2 : d === 4 || d === 4 * n ? 4 : Math.SQRT2); } this.lu = new Int32Array(this.li);
  }
  plano(i, x, j, t, o) { const X = x * this.dx - this.lado / 2, Z = j * this.dx - this.lado / 2; o[i * 3] = X; o[i * 3 + 1] = 2.75 + .07 * Math.sin(X * 2.1 + t * 2.2) + .05 * Math.sin(Z * 2.6 - t * 1.7); o[i * 3 + 2] = Z; }
  update(dt) {
    const { p, o0, n, F } = this, t = this.t; this.tr += dt; const last = this.k === F.length - 1, tc = this.k ? 5.6 : 5.4; this.heat = this.k / F.length * .7;
    if (this.fase === 0 && this.tr > (this.k ? .2 : .5)) { this.fase = 1; this.tr = 0; this.nc = 0; this.toc = 0; this.suena('tela', .7); } else if (this.fase === 1 && this.tr > tc - (last ? .9 : 0) && !this.fin) { if (last) this.acaba(3.2); else { this.fase = 2; this.tr = 0; this.suena('tela', .8, 0, 1.25); } } else if (this.fase === 2 && this.tr > 1.45) { this.fase = 0; this.tr = 0; this.k++; }
    const sub = 1, h = dt / sub, f = bajo[F[this.k]], M = n * n; let to = 0;
    if (this.fase !== 1) { const q = this.fase === 2 ? clamp(this.tr / 1.3) : 1, a = [0, 0, 0], k = 1 - Math.exp(-h * lerp(1.5, 13, q * q)); for (let j = 0, i = 0; j < n; j++) for (let x = 0; x < n; x++, i++) { this.plano(i, x, j, t, this._a || (this._a = new Float32Array(M * 3))); const c = i * 3, r = Math.hypot(x / (n - 1) - .5, j / (n - 1) - .5) * 1.4, w = this.fase === 2 ? 1 - Math.exp(-h * 14 * smooth(r * .55, r * .55 + .4, q)) : k; for (let s = 0; s < 3; s++) { o0[c + s] = p[c + s]; p[c + s] += (this._a[c + s] - p[c + s]) * w; } } return; }
    const g = 4.6 * h * h, dr = Math.exp(-h * 1.5); for (let i = 0; i < M * 3; i += 3) { for (let s = 0; s < 3; s++) { const v = clamp((p[i + s] - o0[i + s]) * dr, -.05, .05); o0[i + s] = p[i + s]; p[i + s] += v - (s === 1 ? g : 0); } }
    const { lu, ll } = this; for (let it = 0; it < 7; it++) for (let q = 0; q < ll.length; q++) { const a = lu[q * 2] * 3, b = lu[q * 2 + 1] * 3, x = p[b] - p[a], y = p[b + 1] - p[a + 1], z = p[b + 2] - p[a + 2], d = Math.sqrt(x * x + y * y + z * z) || 1e-6, r = ll[q], k = (d - r) / d * .5 * (d > r ? .95 : r > this.dx * 1.9 ? .30 : .18); p[a] += x * k; p[a + 1] += y * k; p[a + 2] += z * k; p[b] -= x * k; p[b + 1] -= y * k; p[b + 2] -= z * k; }
    const e = .02, gr = .035; for (let i = 0; i < M * 3; i += 3) { const x = p[i], y = p[i + 1], z = p[i + 2]; if (y < 2) { const d = f(x, y, z) - gr; if (d < 0) { let nx = f(x + e, y, z) - f(x - e, y, z), ny = f(x, y + e, z) - f(x, y - e, z), nz = f(x, y, z + e) - f(x, y, z - e); const l = Math.hypot(nx, ny, nz) || 1; p[i] -= nx / l * d; p[i + 1] -= ny / l * d; p[i + 2] -= nz / l * d; for (let s = 0; s < 3; s++) o0[i + s] += (p[i + s] - o0[i + s]) * .42; to++; } } if (p[i + 1] < gr) { p[i + 1] = gr; o0[i] += (p[i] - o0[i]) * .35; o0[i + 2] += (p[i + 2] - o0[i + 2]) * .35; to++; } }
    if (to > this.nc + M * .045) { this.nc = to; if (!this.S.asmr || !this.toc) this.suena('tela', .5); this.toc = 1; }
  }
  render(g) {
    const { L, p, o0, n, nr, z, or, cc } = this, t = this.td(g), q = g.a, an = this.gy * 0 + this.vg * t * 2 + .5, ca = Math.cos(an), sa = Math.sin(an), in0 = lerp(.56, .98, this.k === this.F.length - 1 ? smooth(.2, 4, this.fase === 1 ? this.tr : 0) : 0), ci = Math.cos(in0), si = Math.sin(in0), D = 9, E = 2060, M = n * n, X = this._x || (this._x = new Float32Array(M)), Y = this._y || (this._y = new Float32Array(M)), Z = this._z || (this._z = new Float32Array(M)); this.cam(g, 0, -40, 1 + .04 * Math.sin(t * .3) + (this.fin ? .06 * smooth(0, 2, t - this.fin) : 0));
    const pr = (x, y, zz) => { const a = x * ca - zz * sa, b = x * sa + zz * ca, yy = y - .75, u = yy * ci - b * si, d = D - (b * ci + yy * si); return [a * E / d, -u * E / d + 60, d]; };
    /* suelo redondo */
    { const xs = [], ys = [], xs2 = [], ys2 = []; for (let i = 0; i < 72; i++) { const a = i / 72 * TAU, c = pr(Math.cos(a) * 2.02, 0, Math.sin(a) * 2.02), d = pr(Math.cos(a) * 2.02, -.16, Math.sin(a) * 2.02); xs.push(c[0]); ys.push(c[1]); xs2.push(d[0]); ys2.push(d[1]); } const c = L.light ? [1, 1, 1] : mixL(L.bg1, L.ink, .17); g.poly(xs2, ys2, 72, mul(c, .72)); g.poly(xs, ys, 72, c); /* sombra de la tela */ let hm = 0; for (let i = 1; i < M * 3; i += 3) hm += p[i]; hm /= M; const k = clamp(1 - hm / 3), s = pr(0, 0, 0); g.put(s[0], s[1], 760, 420, 1, 0, 3, 1, [0, 0, 0], .16 + .3 * k, 1.1, 0, 0, 0); }
    for (let i = 0; i < M; i++) { const c = i * 3, r = pr(lerp(o0[c], p[c], q), lerp(o0[c + 1], p[c + 1], q), lerp(o0[c + 2], p[c + 2], q)); X[i] = r[0]; Y[i] = r[1]; Z[i] = r[2]; }
    for (let j = 0, i = 0; j < n; j++) for (let x = 0; x < n; x++, i++) { const a = (x < n - 1 ? i + 1 : i) * 3, b = (x ? i - 1 : i) * 3, c = (j < n - 1 ? i + n : i) * 3, d = (j ? i - n : i) * 3, ux = p[a] - p[b], uy = p[a + 1] - p[b + 1], uz = p[a + 2] - p[b + 2], vx = p[c] - p[d], vy = p[c + 1] - p[d + 1], vz = p[c + 2] - p[d + 2]; let nx = uz * vy - uy * vz, ny = ux * vz - uz * vx, nz = uy * vx - ux * vy; ny = -(uz * vx - ux * vz); const l = Math.hypot(nx, ny, nz) || 1; nr[i * 3] = nx / l; nr[i * 3 + 1] = ny / l; nr[i * 3 + 2] = nz / l; }
    /* normales suavizadas: la seda no hace esquinas */
    const nb = this._n || (this._n = new Float32Array(M * 3)); for (let v = 0; v < 3; v++) { nb.set(nr); for (let j = 1; j < n - 1; j++) for (let x = 1; x < n - 1; x++) { const i = (j * n + x) * 3; for (let s = 0; s < 3; s++) nr[i + s] = nb[i + s] * .3 + (nb[i - 3 + s] + nb[i + 3 + s] + nb[i - n * 3 + s] + nb[i + n * 3 + s]) * .12 + (nb[i - n * 3 - 3 + s] + nb[i - n * 3 + 3 + s] + nb[i + n * 3 - 3 + s] + nb[i + n * 3 + 3 + s]) * .055; } } for (let i = 0; i < M * 3; i += 3) { const l = Math.hypot(nr[i], nr[i + 1], nr[i + 2]) || 1; nr[i] /= l; nr[i + 1] /= l; nr[i + 2] /= l; }
    const m = n - 1; for (let i = 0; i < or.length; i++) { const a = Math.floor(i / m) * n + i % m; z[i] = Z[a] + Z[a + 1] + Z[a + n] + Z[a + n + 1]; } or.sort((a, b) => z[b] - z[a]);
    const lx = -.45, ly = .78, lz = .43, S = this._s || (this._s = []); for (let i = 0; i < M; i++) { const a = nr[i * 3] * ca - nr[i * 3 + 2] * sa, c = nr[i * 3] * sa + nr[i * 3 + 2] * ca, b = nr[i * 3 + 1]; let f = a * lx + b * ly + c * lz; const vz = b * si + c * ci, sg = vz < 0 ? -1 : 1; f *= sg; const h = Math.pow(Math.max(0, 2 * f * Math.abs(vz) - (ly * si + lz * ci)), 14), fr = Math.pow(1 - Math.abs(vz), 3); S[i] = [.34 + .78 * Math.max(0, f) + .12 * fr, h * .34 + fr * .08]; }
    const co = (c, s) => [c[0] * s[0] + s[1], c[1] * s[0] + s[1], c[2] * s[0] + s[1]]; for (const i of or) { const a = Math.floor(i / m) * n + i % m, c = cc[i]; g.room(4, 6); const I = g.xa, v = g.vert(X[a], Y[a], co(c, S[a]), 1, 0, 0, 0); g.vert(X[a + 1], Y[a + 1], co(c, S[a + 1]), 1, 0, 0, 0); g.vert(X[a + n + 1], Y[a + n + 1], co(c, S[a + n + 1]), 1, 0, 0, 0); g.vert(X[a + n], Y[a + n], co(c, S[a + n]), 1, 0, 0, 0); I[g.nx++] = v; I[g.nx++] = v + 1; I[g.nx++] = v + 2; I[g.nx++] = v; I[g.nx++] = v + 2; I[g.nx++] = v + 3; }
  }
};

/* ===== Nunca toca: la bola cruza los aros justo cuando se abre su hueco; en cada vuelta hay un aro más ===== */
SCENES.nuncatoca = class extends Calma {
  init() {
    const { R } = this; this.N = this.o('N', () => R.i(7, 9)); this.P = this.o('P', () => R.r(2.7, 3)); this.A = 640; this.h0 = R.n(); this.t0 = .5; this.br = 25 * this.tb; this.gr = 19; const N = this.N; this.ar = Array.from({ length: N }, (_, i) => { const r = lerp(100, 485, i / (N - 1)), a = this.P / TAU * Math.acos(r / this.A), g = R.sign(), v = d => Math.max(1, Math.round(d / .62)); return { r, a, g, vf: v(2 * a), vd: v(this.P / 2 - 2 * a), w: (this.br * 2 + 34) / r, ci: i }; });
    /* orden en que aparecen: del centro hacia fuera o al revés */
    const o = R.pick([0, 1, 2]), l = [...this.ar.keys()]; if (o === 1) l.reverse(); if (o === 2) R.shuffle(l); l.forEach((k, i) => this.ar[k].ci = i); { const q = this.ar[0]; this.tc = this.t0 + (N + 1) * this.P + this.P / 2 + q.a; this.vc = TAU / this.P * Math.sqrt(this.A * this.A - 1e4); this.fi = this.tc + .5; } this.nx = 0; this.ev = []; for (let c = 0; c <= N + 1; c++) for (const q of this.ar) if (c >= q.ci) for (const d of [q.a, this.P / 2 - q.a, this.P / 2 + q.a, this.P - q.a]) this.ev.push([this.t0 + c * this.P + d, q]); this.ev.sort((a, b) => a[0] - b[0]); this.ev = this.ev.filter(e => e[0] < this.tc + .01); this.ti = R.r(TAU);
  }
  y(t) { const s = t - this.t0; if (t > this.tc) return 100 * Math.exp((this.tc - t) * this.vc / 100); return s < 0 ? -this.A : -this.A * Math.cos(TAU * s / this.P); }
  /* giro del aro: medias vueltas entre cruce y cruce, casi parado al cruzar */
  ang(q, t) { const P = this.P, s = Math.max(0, t - this.t0), h = P / 2, n = Math.floor((s + q.a) / h), x = s + q.a - n * h, f = 2 * q.a, e = u => { u = clamp(u); return lerp(u, u * u * u * (u * (u * 6 - 15) + 10), .9); }; return q.g * PI * (n * (q.vf + q.vd) + (x < f ? e(x / f) * q.vf : q.vf + e((x - f) / (h - f)) * q.vd)); }
  update() {
    const t = this.t; this.heat = clamp(t / this.fi) * .8; while (this.nx < this.ev.length && t >= this.ev[this.nx][0]) { const [, q] = this.ev[this.nx++]; q.p = t; if (this.S.asmr) this.S.step(this.N - 1 - this.ar.indexOf(q) + 2, .6); else this.S.next(.6); } if (t >= this.fi && !this.fin) this.acaba(3);
  }
  render(g) {
    const { L, br, ar, gr } = this, t = this.td(g), tt = Math.min(t, this.fi), z = this.fin ? t - this.fin : -1, y = this.y(tt), c0 = L.ramp.cy(this.h0), ink = L.light ? L.ink : [1, 1, 1]; this.cam(g, 0, 0, 1 + (z > 0 ? .04 * smooth(0, 1, z) : 0), this.ti * 0); g.seg(0, -this.A, 0, this.A, 4, L.ink, .10);
    for (const s of [-1, 1]) { g.ring(0, s * this.A, br + 14, 4, L.ink, .22); }
    ar.forEach((q, i) => {
      const na = this.t0 + (q.ci - .32) * this.P, e = q.ci ? backOut((t - na) / .6) : backOut(t / .5); if (e <= 0) return; const c = L.ramp.at(i / Math.max(1, ar.length - 1)), a = this.ang(q, tt) + PI / 2, r = q.r * lerp(.7, 1, clamp(e, 0, 1.2)), w = q.w / 2 * (z > 0 ? 1 - easeIO((z - .15 - i * .06) / .5) : 1), pu = q.p ? Math.exp(-(t - q.p) * 7) : 0, gl = z > 0 ? Math.exp(-Math.pow((z * 1.6 - .3 - i / ar.length) / .16, 2)) : pu * .5, cc = mixL(c, [1, 1, 1], gl * .6), W = gr * (1 + gl * .5); const cap = gr / 2 / r; for (let k = 0; k < 2; k++) g.arc(0, 0, r, W, a + k * PI + w + cap * (w > .01 ? 1 : 0), a + (k + 1) * PI - w - cap * (w > .01 ? 1 : 0), cc, clamp(e * 2), 0, w > .01); if (gl > .05) g.ring(0, 0, r, W * 3, c, gl * .16);
    }); g.shadow(0, y, br, .3); g.glow(0, y, br * 4, c0, .35); g.ball(0, y, br * (z > 0 ? 1 + .25 * Math.sin(clamp(z / .5) * PI) : 1), L.dark ? mixL(c0, [1, 1, 1], .55) : L.ink); if (z > 0) for (let i = 0; i < 3; i++) { const q = clamp(z / 1.6 - .25 - i * .12); if (q > 0) g.ring(0, 0, 60 + 600 * easeOut(q), 10 * (1 - q), L.ramp.cy(this.h0 + i * .2), 1 - q); }
  }
};
