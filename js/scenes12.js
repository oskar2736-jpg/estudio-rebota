/* scenes12.js: prensas de acero a golpe de hardcore. No van a un ritmo fijo: la canción (Machaca, en beats.js) dice en qué segundo
   cae cada golpe y las piezas llegan justo entonces. Sólo se multiplica lo que queda aplastado; el golpe despide a las bolas, sin más efectos. */
'use strict';

const RE = 1.8;                                            // hueco, en radios de bola, que dejan las piezas de acero al cerrarse
class Acero extends Prensa {
  static looks = 'd';                                      // al azar, siempre fondo oscuro: el acero y las estelas lucen más
  arranca(o) {
    const { R, S } = this; this.caja({ v: 880, r: 32, ...o }); {      // las bolas no cambian de tamaño en todo el vídeo: su radio dice cuántas caben, o al revés si se elige cuántas
      const s = o.llena * o.area0 / PI, q = R.r(19.5, 22.5) * this.tb; this.rb = this.r0 = this.O.N ? Math.min(34, Math.sqrt(s / this.O.N)) : q; this.N = Math.round(s / this.rb ** 2);
    } this.rfijo = true; if (this.o('es', () => 1)) this.L.trail = Math.max(1, this.L.trail ?? 1); this.H = S.golpes; this.hi = 0; this.nh = this.H.length - 1; this.gr = this.o('gr', () => 0) * 1900; this.golpe = -1; this.blanca = new Uint8Array(1300).map(() => R.chance(.24) ? 2 : R.chance(.22) ? 1 : 0); this.tono = this.h0; this.st = mixL([.5, .53, .58], this.L.ramp.cy(this.pc), .1);
  }
  lleno() { return false; }
  suena() { this.nue = this.sx = 0; }
  /* bolas que debería haber tras el golpe k para llegar llena al final */
  meta(k) { return Math.pow(this.N, Math.pow(clamp((k + 1) / this.nh), this.ex || .45)); }
  /* de 0 a 1, cuánto va por delante de ese plan: entonces las piezas cierran un poco menos */
  sobra() { const m = this.meta(this.hi); return this.B.n < 30 ? 0 : clamp((this.B.n / m - .95) / .35); }
  update(dt) {
    const { B } = this; this.golpe = -1; if (!this.mode) { B.ritmo(this.v0, dt * (this.gr ? 0 : 1.6)); if (this.gr) for (let i = 0; i < B.n; i++) B.vy[i] += this.gr * dt; }
    super.update(dt); if (this.mode || this.golpe < 0) return; const k = this.golpe, h = this.H[k]; if (h.k === 3) return this.revienta();
    const l = this.pilladas(k), hijas = clamp(Math.ceil((this.meta(k) - B.n) / Math.max(1, l.length)) + 1, 2, 5); for (const i of l) this.parte(i, hijas); this.lanza(h.k > 1 ? 1 : .6);
    if (B.n >= this.N && k < this.nh - 1) this.H = [...this.H.slice(0, k + 1), { t: this.H.slice(k + 1).find(x => x.t > h.t + .3).t, k: 3 }];      // ya no caben más: el siguiente golpe es el último
    this.sale(k);
  }
  /* reloj: avanza al golpe que toque */
  mueve(dt) { const { t, H } = this; this.since = 0; this.coloca(t); if (this.hi < H.length && t >= H[this.hi].t - 1e-6) this.golpe = this.hi++; }
  sale() { }
  /* una bola aplastada se parte en n, en su sitio */
  parte(i, n) { const { R, B } = this, x = B.x[i], y = B.y[i], r = this.rb, w = R.r(TAU); this.dup = (this.dup || 0) + 1; for (let j = 1; j < n; j++) { const a = w + j / (n - 1) * TAU, q = this.suelta(x + Math.cos(a) * r * .8, y + Math.sin(a) * r * .8, a, 0); if (q < 0) return; B.vx[q] = B.vx[i] + Math.cos(a) * 260; B.vy[q] = B.vy[i] + Math.sin(a) * 260; if (this.Rw) { const d = Math.hypot(B.x[q], B.y[q]), m = this.Rw - r; if (d > m) { B.x[q] *= m / d; B.y[q] *= m / d; } } } }
  /* el golpe empuja hacia fuera a las que tiene cerca */
  onda(x, y, R0, v) { const { B } = this; for (let i = 0; i < B.n; i++) { const dx = B.x[i] - x, dy = B.y[i] - y, d = Math.hypot(dx, dy) + 1e-3, k = v * (1 - d / R0); if (k > 0) { B.vx[i] += dx / d * k; B.vy[i] += dy / d * k; } } }
  /* choque con algo que se mueve a (vx, vy); (nx, ny) sale de la pieza hacia la bola */
  choca(i, nx, ny, pen, vx = 0, vy = 0) {
    const { B } = this; B.x[i] += nx * pen; B.y[i] += ny * pen; const v = (B.vx[i] - vx) * nx + (B.vy[i] - vy) * ny; if (v >= 0) return; const e = lerp(1, .35, smooth(40, 400, B.n)); B.vx[i] -= nx * v * (1 + e); B.vy[i] -= ny * v * (1 + e);
    const s = Math.hypot(B.vx[i], B.vy[i]); if (s > 2500) { B.vx[i] *= 2500 / s; B.vy[i] *= 2500 / s; }
  }
  bounce(i, nx, ny) { this.choca(i, -nx, -ny, 0); return false; }
  /* con muy pocas bolas, la lleva hacia (x, y) para que esté allí dentro de a segundos */
  lleva(i, x, y, a, dt) { const { B } = this, vx = (x - B.x[i]) / Math.max(a, .05), vy = (y - B.y[i]) / Math.max(a, .05), k = Math.min(1, dt * 14); B.vx[i] += (clamp(vx, -2300, 2300) - B.vx[i]) * k; B.vy[i] += (clamp(vy, -2300, 2300) - B.vy[i]) * k; }
  /* segundos hasta el golpe que viene */
  falta() { const h = this.H[this.hi]; return h ? h.t - this.t : 9; }

  /* --- dibujo --- */
  shine(k) { if (this.L.dark) k *= .66; return k < .5 ? mixL([.02, .022, .028], this.st, k * 2) : mixL(this.st, [1, 1, 1], (k - .5) * 1.7); }
  balls(g) {
    const { B, L } = this, A = g.a, n = B.n, e = this.in(.35), S = this.S, p = S.plan ? S.plan[Math.min(S.n - 1, Math.floor(this.t / S.bar))] : 'D', to = this.h0 + (p === 'E' ? .42 : p === 'b' ? .2 : 0); this.tono += (to - this.tono) * (1 - Math.exp(-this.fd * 7));
    if ((L.trail ?? 1) > .01) { for (let i = 0; i < n; i++) B.c[i] = this.tono; const k = smooth(15, 150, n); this.tails(g, B, lerp(.6, .2, k), 1.5, lerp(1, .62, k)); }
    const c = [L.ramp.cy(this.tono), L.ramp.cy(this.tono + .3), L.light ? mixL(L.ink, L.ramp.cy(this.tono), .2) : [.93, .94, .97]]; if (n < 140) for (let i = 0; i < n; i++) { g.shadow(B.gx(i, A), B.gy(i, A), B.r[i], .22); g.glow(B.gx(i, A), B.gy(i, A), B.r[i] * 3, c[this.blanca[i]], lerp(.34, .06, n / 140)); }
    for (let i = 0; i < n; i++) g.ball(B.gx(i, A), B.gy(i, A), B.r[i] * e, c[i ? this.blanca[i] : 0]);
  }
  /* pieza recta de acero, clara por el centro y oscura por los cantos; (dx, dy) es hacia dónde golpea */
  bloque(g, x, y, hw, hh, dx, dy) {
    const N = 10, v = !!dx, a = v ? hh : hw; g.shadow(x, y, Math.max(hw, hh) * .8, .2); if (!this.L.light) g.box(x, y, 2 * hw + 40, 2 * hh + 40, 0, 30, [0, 0, 0], .35);
    for (let j = 0; j < N; j++) { const u = j / N * 2 - 1, w = u + 2 / N, c = this.shine(luz(u)), d = this.shine(luz(w)); if (v) g.quad(x - hw, y + u * a, x + hw, y + u * a, x + hw, y + w * a, x - hw, y + w * a, c, 1, 0, d); else g.quad(x + u * a, y - hh, x + u * a, y + hh, x + w * a, y + hh, x + w * a, y - hh, c, 1, 0, d); }
    const f = this.L.ramp.cy(this.pc), X = x + dx * (hw - 7), Y = y + dy * (hh - 7), b = this.shine(.12); g.line(X - (v ? 0 : a), Y - (v ? a : 0), X + (v ? 0 : a), Y + (v ? a : 0), 14, f, 1); for (const s of [-1, 1]) for (const q of [-.8, 0, .8]) { const m = v ? hw * .1 * s - dx * hw * .2 : a * q, z = v ? a * q : hh * .1 * s - dy * hh * .2; if (s > 0) { g.disc(x + m, y + z, 11, b); g.disc(x + m - 2, y + z - 2, 6, this.shine(.75)); } }
  }
  vastago(g, x0, y0, x1, y1, w) { const h = x0 === x1, n = 6; for (let j = 0; j < n; j++) { const u = (j / n * 2 - 1) * w / 2, z = u + w / n, c = this.shine(luz(j / n * 2 - 1) * .8), d = this.shine(luz((j + 1) / n * 2 - 1) * .8); if (h) g.quad(x0 + u, y0, x1 + u, y1, x1 + z, y1, x0 + z, y0, c, 1, 0, d); else g.quad(x0, y0 + u, x1, y1 + u, x1, y1 + z, x0, y0 + z, c, 1, 0, d); } }
  aro(g, r, w) { const e = this.in(.45); g.disc(0, 0, r * e, this.L.pane, this.L.paneA * .6); this.ring(g, r * e + w / 2 + 1, 0, TAU, w * .6, true, .8, 0);
    /* un tramo encendido da vueltas al aro, sin prisa */
    const a = this.h0 * TAU + this.t * 1.3, c = this.L.light ? this.L.ink : mixL(this.L.ramp.cy(this.tono), [1, 1, 1], .7), n = 24, R = r * e + w / 2 + 1; for (let i = 1; i < n; i++) { const u = i / n * 2 - 1, t = a + u * .62; g.glow(Math.cos(t) * R, Math.sin(t) * R, 105, this.L.ramp.cy(this.tono), .22 * (1 - u * u)); }
    g.rb(); for (let i = 0; i <= n; i++) { const u = i / n * 2 - 1, t = a + u * .62; g.rp(Math.cos(t) * R, Math.sin(t) * R, w * lerp(.6, 1.2, 1 - u * u), c, 1 - u * u * u * u); } g.re(false, 0);
  }
}
/* brillo de un cilindro de acero, u de -1 a 1 */
const luz = u => clamp(.1 + .62 * Math.pow(Math.max(0, 1 - Math.pow((u + .3) * .85, 2)), 1.6) + .16 * Math.exp(-Math.pow((u - .72) / .16, 2)));

/* ===== Mazas de acero: dos cuñas de acero clavadas a un eje corren por el anillo en sentidos contrarios y chocan en cada golpe ===== */
SCENES.duroconos = class extends Acero {
  init() {
    const { R } = this, Rw = this.Rw = 490; this.arranca({ llena: .54, area0: PI * Rw * Rw }); this.hx = this.hy = Rw; this.R0 = 205; this.w0 = 9; this.sl = (47 - this.w0) / (Rw - this.R0); this.iv = 1 / Math.hypot(1, this.sl);
    this.fi = PI / 2 + R.r(-.5, .5); const g = this.junta() / 2, s = 1.9; this.P = [{ a: this.fi - g - s, d: s }, { a: this.fi + g + s, d: -s }].map(p => ({ ...p, x: p.a, px: p.a, y: 0, py: 0, vx: 0, vy: 0, f: 0, b: 0 })); this.t0 = 0; this.t1 = this.H[0].t; this.mas = 1; this.suelta(Math.cos(this.fi) * 300, Math.sin(this.fi) * 300, R.r(TAU), this.h0);
  }
  /* ángulo entre las dos ejes al chocar: casi se tocan por el borde y en medio cabe una fila de bolas, apretada */
  junta() { const r = .8 * this.Rw; return (2 * (this.w0 + this.sl * (r - this.R0)) + RE * this.rb + Math.max(1.1 * this.rb, 46 - this.rb) * this.sobra()) / r; }
  /* viaje hasta el golpe que viene. mas: cuál va por delante, girando a favor del reloj */
  sale(k) {
    const { P, H, R } = this, h = H[k + 1]; this.t0 = H[k].t; this.t1 = h.t; const T = h.t - H[k].t, a = P[this.mas], b = P[1 - this.mas], g = this.junta(); a.a = a.x; b.a = b.x;
    if (T < .34) { const s = (g - (a.x - b.x)) / 2; a.d = s; b.d = -s; a.b = Math.min(1.1, 3.4 * T); b.b = -a.b; return; }      // no da tiempo a dar la vuelta: rebotan y se cierran en el mismo sitio
    const D = TAU - (a.x - b.x) - g, f = R.r(.4, .6); a.d = f * D; b.d = -(1 - f) * D; a.b = b.b = 0; this.fi = a.a + a.d + g / 2; this.mas = 1 - this.mas; P[this.mas].x += TAU; P[this.mas].a += TAU; P[this.mas].px += TAU;
  }
  coloca(t) {
    const u = clamp((t - this.t0) / Math.max(.01, this.t1 - this.t0)), s = .55 * u + .45 * u * u * u; for (const p of this.P) p.x = p.a + p.d * s + p.b * 4 * u * (1 - u); const a = this.falta(), { B } = this;
    if (B.n < 9 && a > .02 && a < .5) for (let i = 0; i < B.n; i++) this.lleva(i, Math.cos(this.fi) * (330 + i * 12), Math.sin(this.fi) * (330 + i * 12), a, 1 / 120);
  }
  toca(i, p) {
    const { B, R0, sl, iv } = this, c = Math.cos(p.x), s = Math.sin(p.x), x = B.x[i], y = B.y[i], l = x * c + y * s, q = y * c - x * s, r = B.r[i], a = (Math.abs(q) - this.w0 - sl * (l - R0)) * iv, b = R0 - l, m = Math.max(a, b); if (m >= r) return;
    const lado = a >= b, n = lado ? -sl * iv : -1, o = lado ? (q < 0 ? -iv : iv) : 0; this.choca(i, n * c - o * s, n * s + o * c, r - m, -y * p.vx, x * p.vx);
  }
  paredes(i) { const { B } = this, d = Math.hypot(B.x[i], B.y[i]), m = this.Rw - B.r[i]; if (d > m) this.choca(i, -B.x[i] / d, -B.y[i] / d, d - m); }
  /* las que se han quedado entre las dos mazas, sin sitio */
  pilladas() { const { B, P } = this, a = P[this.mas].x, b = P[1 - this.mas].x, m = (a + b) / 2, g = Math.abs(a - b) / 2, l = []; for (let i = 0; i < B.n; i++) { const d = Math.hypot(B.x[i], B.y[i]); if (d > this.R0 && Math.abs(angDiff(Math.atan2(B.y[i], B.x[i]), m)) < g && 2 * d * g - 2 * (this.w0 + this.sl * (d - this.R0)) < 2 * B.r[i] + HOLGURA) l.push(i); } this.cm = m; return l; }
  lanza(k) { const m = this.cm; this.onda(Math.cos(m) * 400, Math.sin(m) * 400, 420, 1500 * k); }
  revienta() { this.P.forEach(p => { const a = p.x; p.x = p.px = Math.cos(a) * 340; p.y = p.py = Math.sin(a) * 340; p.hw = p.hh = 70; }); super.revienta(); }
  marco(g) { this.aro(g, this.Rw, 14); }
  pinta(g, p) {
    const A = g.a, a = lerp(p.px, p.x, A), c = Math.cos(a), s = Math.sin(a), { R0, Rw, w0 } = this, w1 = 47, N = 12, X = (l, q) => l * c - q * s, Y = (l, q) => l * s + q * c, R1 = Rw - 5; g.line(X(20, 0), Y(20, 0), X(R0, 0), Y(R0, 0), 7, this.shine(.45)); g.shadow(X(380, 0), Y(380, 0), 70, .25);
    for (let j = 0; j < N; j++) { const u = j / N * 2 - 1, v = u + 2 / N, C = this.shine(luz(u)), D = this.shine(luz(v)); g.quad(X(R0, u * w0), Y(R0, u * w0), X(R1, u * w1), Y(R1, u * w1), X(R1, v * w1), Y(R1, v * w1), X(R0, v * w0), Y(R0, v * w0), C, 1, 0, D); }
    g.line(X(R0, -w0), Y(R0, -w0), X(R1, -w1), Y(R1, -w1), 3, this.shine(.8)); g.line(X(R0, w0), Y(R0, w0), X(R1, w1), Y(R1, w1), 3, this.shine(.25)); const f = this.L.ramp.cy(this.pc); for (const [l, w] of [[R1 - 34, 9], [R1 - 56, 4]]) { const h = w0 + this.sl * (l - R0) - 2; g.line(X(l, -h), Y(l, -h), X(l, h), Y(l, h), w, f); }
    g.disc(0, 0, 30, this.shine(.16)); g.disc(0, 0, 25, this.shine(.5)); g.disc(-5, -6, 13, this.shine(.72)); g.disc(0, 0, 7, f);
  }
};

/* ===== Diafragma: seis cuchillas que se cierran a la vez, girando, y se abren de golpe ===== */
SCENES.duroiris = class extends Acero {
  init() { const { R } = this; this.A = 412; this.Rw = 500; this.arranca({ llena: .56, area0: 2 * Math.sqrt(3) * this.A ** 2 }); this.hx = this.hy = 480; this.giro = R.r(TAU); this.sg = R.sign(); this.P = [{ x: this.A, px: this.A, y: this.giro, py: this.giro, vx: 0, vy: 0, f: 0, hw: 60, hh: 60 }]; this.t0 = 0; this.a0 = this.A; this.apunta(0); this.suelta(R.r(-160, 160), R.r(-160, 160), R.r(TAU), this.h0); }
  /* abertura en la que las bolas que hay quedan apretadas unas contra otras */
  justa() { return Math.max(1.02 * this.rb, Math.sqrt(this.B.n * PI * this.rb ** 2 / (.8 * 2 * Math.sqrt(3)))); }
  /* entre golpe y golpe: se abre deprisa hasta donde dé tiempo y se cierra acelerando */
  apunta(k) { const h = this.H[k]; this.t1 = h.t; const T = this.t1 - this.t0; this.ta = this.t1 - Math.min(.2, T * .45); this.am = k ? Math.min(this.A, this.a0 + 2100 * (this.ta - this.t0)) : this.A; this.tc = null; }
  sale(k) { this.t0 = this.H[k].t; this.a0 = this.P[0].x; this.apunta(k + 1); }
  coloca(t) {
    const p = this.P[0], { B } = this; if (t < this.ta) { const u = clamp((t - this.t0) / Math.max(.01, this.ta - this.t0)); p.x = lerp(this.a0, this.am, 1 - Math.pow(1 - u, 2.6)); } else { if (this.tc === null) { const h = this.H[this.hi], j = this.justa(); this.llena_ = !h || h.k > 1 || B.n < 24; if (this.llena_ && this.sobra() > .6) this.llena_ = false; this.tc = Math.min(this.llena_ ? j : lerp(j, this.A, .5), this.am - 12); } const u = clamp((t - this.ta) / (this.t1 - this.ta)); p.x = lerp(this.am, this.tc, u * u); }
    const D = t / this.S.fin, v = .35 + 1.5 * smooth(.62, 1, D); this.giro += this.sg * v / 120; p.y = this.giro + this.sg * .7 * (1 - p.x / this.A);
  }
  toca(i, p) { const { B } = this, m = p.x - B.r[i]; for (let k = 0; k < 6; k++) { const a = p.y + k * PI / 3, c = Math.cos(a), s = Math.sin(a), d = B.x[i] * c + B.y[i] * s - m; if (d > 0) this.choca(i, -c, -s, d, p.vx * c, p.vx * s); } }
  paredes() { }
  /* en los golpes flojos no llega a cerrarse y no aplasta a ninguna. En los gordos, las que tocan alguna cuchilla, con todas las demás apretadas detrás */
  pilladas() { const { B, P } = this, p = P[0], l = []; if (!this.llena_) return l; for (let i = 0; i < B.n; i++) for (let k = 0; k < 6; k++) { const a = p.y + k * PI / 3; if (B.x[i] * Math.cos(a) + B.y[i] * Math.sin(a) > p.x - B.r[i] * 1.35 - 3) { l.push(i); break; } } return l; }
  lanza(k) { this.onda(0, 0, 900, 1250 * k); }
  revienta() { const { R } = this; this.P = Array.from({ length: 6 }, (_, k) => { const a = this.giro + k * PI / 3, x = Math.cos(a) * 330, y = Math.sin(a) * 330; return { x, y, px: x, py: y, hw: 90, hh: 90 }; }); super.revienta(); }
  marco(g) { this.aro(g, this.Rw, 14); }
  render(g) { this.start(g); if (this.mode < 2) { this.marco(g); this.balls(g); for (const p of this.P) this.pinta(g, p); } else this.balls(g); this.fx.draw(g); }
  pinta(g, p) {
    const A = g.a, a = lerp(p.px, p.x, A), r = lerp(p.py, p.y, A), Rw = this.Rw - 3, s = this.sg, v = 2 * a / Math.sqrt(3), xs = [], ys = [];
    for (let k = 0; k < 6; k++) {
      /* de cada vértice del hexágono sale un filo hasta el aro; la cuchilla es lo que hay entre dos filos */
      const n = r + k * PI / 3, tx = -Math.sin(n) * s, ty = Math.cos(n) * s, h = Math.sqrt(Rw * Rw - a * a), v0 = n - s * PI / 6, m = n - s * PI / 3, ux = -Math.sin(m) * s, uy = Math.cos(m) * s; let i = 0; const V = [Math.cos(v0) * v, Math.sin(v0) * v], F = [Math.cos(n) * a + tx * h, Math.sin(n) * a + ty * h], G = [Math.cos(m) * a + ux * h, Math.sin(m) * a + uy * h], b0 = Math.atan2(F[1], F[0]), b1 = b0 + angDiff(Math.atan2(G[1], G[0]), b0); xs[i] = V[0]; ys[i++] = V[1]; for (let j = 0; j <= 10; j++) { const b = lerp(b0, b1, j / 10); xs[i] = Math.cos(b) * Rw; ys[i++] = Math.sin(b) * Rw; }
      const q = .36 + .22 * Math.cos(n + 2.2), c0 = this.shine(q + .16), c1 = this.shine(q - .16); g.poly(xs, ys, i, c0, 1, c1, (V[0] + F[0]) / 2 + Math.cos(n) * 26, (V[1] + F[1]) / 2 + Math.sin(n) * 26); g.line(V[0], V[1], F[0], F[1], 7, this.shine(.86)); g.line(V[0] + Math.cos(n) * 13, V[1] + Math.sin(n) * 13, F[0] + Math.cos(n) * 13, F[1] + Math.sin(n) * 13, 5, this.L.ramp.cy(this.pc), .9);
      const o = n + s * .62, d = Rw - 34; g.disc(Math.cos(o) * d, Math.sin(o) * d, 13, this.shine(.1)); g.disc(Math.cos(o) * d - 2, Math.sin(o) * d - 2, 8, this.shine(.7));
    }
  }
};

/* ===== Triple prensa: los dos lados a la vez, luego el techo, y en el último golpe los tres ===== */
SCENES.durotriple = class extends Acero {
  init() {
    const { R, hx } = this; this.ex = .33; this.arranca({ llena: .56, area0: 984 * 1010 }); const hw = 52, X = this.hx - hw - 3, Y = -this.hy + hw + 3, ls = this.hy * .4, lt = this.hx * .42; this.P = []; this.placa(-X, 0, hw, ls, { x0: -X, y0: 0, nx: 1, ny: 0, q: 0 }); this.placa(X, 0, hw, ls, { x0: X, y0: 0, nx: -1, ny: 0, q: 0 }); this.placa(0, Y, lt, hw, { x0: 0, y0: Y, nx: 0, ny: 1, q: 1 });
    let q = 0; this.quien = this.H.map((h, i) => { if (!i || h.t - this.H[i - 1].t > .2) q = 1 - q; return h.k === 3 ? 2 : q; }); this.my = this.mx = 0; this.dest = [0, 0]; this.suelta(R.r(-120, 120), R.r(-120, 120), R.r(TAU), this.h0);
  }
  /* 0 recogida, 1 en el golpe */
  avance_(q, t) { const { H, quien: Q } = this; let e = 0; for (let k = Math.max(0, this.hi - 1); k <= Math.min(H.length - 1, this.hi); k++) { if (Q[k] !== q && Q[k] !== 2) continue; const a = H[k].t - t; if (a >= 0) { const T = H[k].t - (k ? H[k - 1].t : 0), s = Math.min(.24, T * .46); e = Math.max(e, Math.pow(clamp(1 - a / s), 1.8)); } else { const T = (H[k + 1] ? H[k + 1].t : 1e9) - H[k].t; e = Math.max(e, 1 - easeIO(-a / Math.min(.34, T * .5))); } } return e; }
  coloca(t) {
    const { P, B, hx, hy } = this, a = this.falta(), q = this.quien[this.hi], dt = 1 / 120, L = 1 - .3 * this.sobra(), e0 = this.avance_(0, t), e1 = this.avance_(1, t), h = this.rb * (RE + 2.2 * this.sobra());
    /* mientras está recogida, cada una busca dónde hay bolas */
    if (e0 < .02) this.my += clamp(this.dest[0] - this.my, -800 * dt, 800 * dt); if (e1 < .02) this.mx += clamp(this.dest[1] - this.mx, -800 * dt, 800 * dt); const ult = q === 2 && this.H[this.hi] && a < .3 ? .62 : 1;
    for (const p of P) if (p.nx) { p.y = this.my; p.x = p.x0 + p.nx * e0 * (hx - 2 * p.hw - 3 - h / 2) * L * ult; } else { p.x = this.mx; p.y = p.y0 + e1 * (2 * hy - 2 * p.hh - 3 - h) * L * ult; }
    if (B.n < 9 && a > .02 && a < .5) for (let i = 0; i < B.n; i++) { if (q === 1) this.lleva(i, this.mx + (i - B.n / 2) * 60, hy - this.rb - 4, a, dt); else this.lleva(i, (i % 2 - .5) * 4, this.my + (i - B.n / 2) * 60, a, dt); }
  }
  sale(k) { const { B, R, hx, hy, P } = this, i = R.i(0, B.n - 1), q = 1 - (this.quien[k] || 0); if (q) { const m = hx - P[2].hw - 2 * P[0].hw - 8; this.dest[1] = clamp(B.x[i], -m, m); } else { const m = hy - P[0].hh; this.dest[0] = clamp(B.y[i], 2 * P[2].hh + 8 - m, m); } }
  toca(i, p) {
    const { B } = this, r = B.r[i], dx = B.x[i] - p.x, dy = B.y[i] - p.y, ex = Math.abs(dx) - p.hw, ey = Math.abs(dy) - p.hh; if (ex >= r || ey >= r) return; let nx = 0, ny = 0, pen;
    if (ex > 0 && ey > 0) { const d = Math.hypot(ex, ey); if (d >= r) return; nx = Math.sign(dx) * ex / d; ny = Math.sign(dy) * ey / d; pen = r - d; } else if (ex + p.vx * Math.sign(dx) * .012 > ey + p.vy * Math.sign(dy) * .012) { nx = Math.sign(dx) || 1; pen = r - ex; } else { ny = Math.sign(dy) || 1; pen = r - ey; } this.choca(i, nx, ny, pen, p.vx, p.vy);
  }
  pilladas(k) { const { B, P } = this, l = []; for (let i = 0; i < B.n; i++) for (const p of P) if ((this.quien[k] === 1) === !p.nx && this.delante(i, p, p.nx, p.ny, 12) && this.aplastada(i, p, p.nx, p.ny, 18)) { l.push(i); break; } this.ult = k; return l; }
  lanza(k) { const { P } = this; if (this.quien[this.ult] === 1) this.onda(P[2].x, P[2].y + P[2].hh, 520, 1300 * k); else this.onda(0, this.my, 520, 1300 * k); }
  dibuja(g) { const A = g.a; for (const p of this.P) { const x = lerp(p.px, p.x, A), y = lerp(p.py, p.y, A); if (p.nx) this.vastago(g, -p.nx * this.hx, y, x, y, 74); else this.vastago(g, x, -this.hy, x, y, 74); } }
  pinta(g, p) { this.bloque(g, lerp(p.px, p.x, g.a), lerp(p.py, p.y, g.a), p.hw, p.hh, p.nx, p.ny); }
};
