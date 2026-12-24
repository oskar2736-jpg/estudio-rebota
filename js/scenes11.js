/* scenes11.js: prensas de gimnasio. Cada una golpea siempre al mismo ritmo, clavada al bombo de la canción (beats.js).
   La posición de las prensas sale sólo del reloj de la música: ni persiguen ni se retrasan. En cada drop, todas las bolas se multiplican. */
'use strict';

const Gym = Base => class extends Base {
  /* tras caja(): un golpe en cada bombo, siempre; la prensa va a la velocidad que pida la canción */
  ritmo() {
    const { S } = this; this.pu = S.pu; this.Tp = this.pu; this.fin = S.fin; this.dr = S.drops.slice(); this.T = S.fin; this.bt = 0; this.np = 0; this.pilladas = []; this.gol = 0;
    /* cuántas bolas tiene que haber en cada momento, en escala logarítmica: [segundo, parte] */
    const [a, b] = S.drops, rr = S.plan.indexOf('r') * S.bar; this.cur = b ? [[0, 0], [a - .01, .42], [a, .56], [rr, .8], [b - .01, .84], [b, .92], [this.fin - 1.3, 1]] : [[0, 0], [a - .01, .42], [a, .56], [this.fin - 1.3, 1]];
  }
  obj(t) { const l = this.cur; let i = 1; while (i < l.length - 1 && t > l[i][0]) i++; const [a, x] = l[i - 1], [b, y] = l[i]; return Math.pow(this.N, lerp(x, y, clamp((t - a) / (b - a)))); }
  /* añade una placa que golpea hacia (nx, ny) cada `cada` segundos; L: lo que recorre hasta tocar */
  prensa(x, y, hw, hh, nx, ny, L, o = {}) { return this.placa(x, y, hw, hh, { x0: x, y0: y, nx, ny, L, cada: this.Tp, off: 0, h: 4, n: 0, ...o }); }
  /* 0 en reposo, 1 en el golpe: baja de golpe justo a tiempo y vuelve con calma */
  empuje(p, t) { const u = (t - p.off) / p.cada, n = Math.floor(u), f = (u - n) * p.cada, a = p.cada - f, ts = Math.min(.19, p.cada * .42), v = Math.min(.42, p.cada * .55), x = clamp(1 - a / ts); return Math.max(n < 0 ? 0 : x * x, n < 1 ? 0 : 1 - easeIO(f / v)); }
  /* hueco que deja al golpear: lo justo para una bola y, cuando la caja está a rebosar, algo más */
  resto(p) { let r = 0; const { B } = this, L = p.L; for (let i = 0; i < B.n && !r; i++) if (this.delante(i, p, p.nx, p.ny, L)) r = B.r[i]; return (r ? 2 * r + 6 : 4) + L * (this.lleno_ ?? .5) * smooth(.72, 1, this.heat); }
  mueve(dt) {
    const { P, t } = this; this.since = 0; for (const p of P) if (p.cada) { p.h = this.sigue(p.h, this.resto(p), dt * 700); const e = this.empuje(p, t) * (p.L - p.h); p.x = p.x0 + p.nx * e; p.y = p.y0 + p.ny * e; const n = Math.floor((t - p.off) / p.cada + 1e-6); if (n > p.n) { p.n = n; this.golpea(p); } }
    this.reloj(dt);
  }
  /* pulsos, drops y reparto de bolas nuevas; igual para todos los modos */
  reloj(dt) {
    const { t } = this; const n = Math.floor(t / this.pu + 1e-6); if (n > this.np) { this.np = n; this.bt = 1; if (this.S.drama()) { this.pc += .13; for (let k = 0; k < 4; k++) this.wf[k] = Math.max(this.wf[k], .55); } } this.bt *= Math.exp(-dt * 7);
    if (this.pilladas.length) this.reparte(); if (this.dr.length && t >= this.dr[0] - 1e-6) { this.dr.shift(); this.drop(); } if (this.B.n < 9) this.guia(dt);
  }
  golpea(p) { p.f = 1; this.gol = 1; this.coge(p, p.nx, p.ny, p.h); if (p.ny || p.nx) this.wf[p.nx > 0 ? 0 : p.nx < 0 ? 1 : p.ny > 0 ? 2 : 3] = 1; this.shake(this.S.drama() ? 11 : 6); this.chispas(p); }
  chispas(p) { const { R } = this, x = p.x + p.nx * (p.hw + p.h * .5), y = p.y + p.ny * (p.hh + p.h * .5), n = this.S.drama() ? 7 : 4; for (let j = 0; j < n; j++) { const u = R.r(-1, 1); this.fx.spark(x + (p.nx ? 0 : u * p.hw), y + (p.ny ? 0 : u * p.hh), 620, 6, this.L.ramp.cy(this.pc + u * .1), .4); } }
  coge(p, nx, ny, g) { const { B } = this; for (let i = 0; i < B.n; i++) if (this.delante(i, p, nx, ny, g)) this.pilladas.push([i, nx, ny]); }
  /* las pilladas se convierten en varias hasta llegar a lo que toca en ese momento de la canción */
  reparte() {
    const { B, R } = this, l = R.shuffle(this.pilladas); this.pilladas = []; let q = Math.ceil(Math.min(this.N, this.obj(this.t + this.Tp * .5)) - B.n); if (B.n < 24) q = Math.max(q, 1); q = Math.min(q, l.length * 4); if (q <= 0) return;
    for (let k = 0; k < l.length && q > 0; k++) { const [i, nx, ny] = l[k], e = Math.min(4, Math.ceil(q / (l.length - k))); this.cu = 1 + e; q -= e; this.dobla(i, nx, ny); }
  }
  cuantas() { return this.cu; }
  dobla(i, nx, ny, k = 1) { const n = this.cu, s = this.N; if (!n || n < 2) return; const t = this.t; this.N = Math.max(s, this.B.n + n); this.t = Math.max(t, this.T); super.dobla(i, nx, ny, k); this.t = t; for (let j = this.B.n - n + 1; j < this.B.n; j++) if (j >= 0) this.B.a[j] = t; this.N = s; }
  suena() { this.nue = this.sx = 0; }                                              // la música ya lleva el golpe
  /* el drop: todas las bolas se duplican a la vez */
  drop() {
    const { B, R, fx, L } = this; this.nue = 0; for (let i = B.n - 1; i >= 0; i--) this.pilladas.push([i, R.r(-1, 1), R.r(-1, 1)]); this.reparte(); this.fl = .3; this.shake(34); this.bt = 1.6; for (let k = 0; k < 3; k++) fx.wave(0, 0, 60 + k * 90, 760 + k * 260, 26 - k * 7, k ? L.ramp.cy(this.h0 + k * .3) : L.ink, .7 + k * .15);
    for (let j = 0; j < 46; j++) { const s = R.i(0, 3), u = R.r(-1, 1), x = s < 2 ? (s ? -1 : 1) * this.hx : u * this.hx, y = s < 2 ? u * this.hy : (s === 2 ? 1 : -1) * this.hy; fx.shard(x, y, x * R.r(.5, 1.5), y * R.r(.5, 1.5) - 200, R.r(14, 28), R.r(8, 13), L.ramp.cy(R.n()), R.r(.7, 1.3), 900); }
    for (let i = 0; i < B.n; i++) { const a = Math.atan2(B.y[i], B.x[i]) + R.r(-.6, .6); B.vx[i] = Math.cos(a) * this.v * 1.5; B.vy[i] = Math.sin(a) * this.v * 1.5; }
  }
  /* con muy pocas bolas, un empujoncito para que alguna esté debajo cuando toque el golpe; la prensa no se mueve de su sitio */
  guia(dt) {
    const { B, t } = this; for (const p of this.P) { if (!p.cada) continue; const a = p.cada - mod(t - p.off, p.cada); if (a > .5 || a < .02) continue; let b = -1, m = 1e9; for (let i = 0; i < B.n; i++) { const d = p.nx ? B.y[i] - p.y : B.x[i] - p.x; if ((B.x[i] - p.x) * p.nx + (B.y[i] - p.y) * p.ny > 0 && Math.abs(d) < m) { m = Math.abs(d); b = i; } } if (b < 0) continue;
      const h = (p.nx ? p.hh : p.hw) * .6, c = p.nx ? p.y : p.x, w = p.nx ? B.y[b] : B.x[b], v = (clamp(w, c - h, c + h) - w) / a; if (Math.abs(w - c) < h) continue; const A = p.nx ? B.vy : B.vx; A[b] += clamp(v - A[b], -5200 * dt, 5200 * dt); }
  }
  /* el toque suelto sólo rebota: aquí se duplica en el golpe y nada más */
  lleno() { return this.t >= this.fin - 1.15; }
  start(g, z = 1) { super.start(g, z * (1 + (this.S.drama() ? .02 : .007) * this.bt * (this.mode === 2 ? 0 : 1))); if (!this.L.light && this.mode < 2) g.glow(0, 0, 900, this.L.ramp.cy(this.pc), (this.S.drama() ? .15 : .06) * this.bt); }
  /* tubo del que cuelga una placa, desde su pared */
  brazo(g, p, w) { const x = lerp(p.px, p.x, g.a), y = lerp(p.py, p.y, g.a); if (p.nx) this.barra(g, -p.nx * this.hx, y, x, y, w); else this.barra(g, x, -p.ny * this.hy, x, y, w); }
  dibuja(g) { for (const p of this.P) if (p.cada) this.brazo(g, p, Math.min(p.nx ? p.hh : p.hw, 60)); }
};
const PrensaGym = Gym(Prensa);

/* ===== A compás: una prensa ancha que cae del techo, siempre igual ===== */
SCENES.gympress = class extends PrensaGym {
  init() { const { R } = this; this.caja({ g: 1300, v: 820, llena: .5 }); this.ritmo(); const w = this.hx * this.o('alto', () => .55), hh = 58; this.prensa(0, -this.hy + hh + 4, w, hh, 0, 1, 2 * this.hy - 2 * hh - 4); this.suelta(R.r(-150, 150), R.r(0, 200), R.r(TAU), this.h0); }
};

/* ===== De pared a pared: ida y vuelta a paso constante, un golpe por pulso ===== */
SCENES.gymside = class extends PrensaGym {
  init() { const { R } = this; this.caja({ g: 500, v: 760, llena: .5 }); this.ritmo(); this.lleno_ = .3; const hh = this.hy * this.o('alto', () => .6); this.p = this.placa(-this.hx + 44, 0, 40, hh, { h: 4, h2: 4 }); this.n = 0; this.suelta(R.r(100, 300), R.r(-100, 100), R.r(TAU), this.h0); }
  mueve(dt) {
    const p = this.p, u = this.t / this.Tp, n = Math.floor(u + 1e-6), f = u - n, d = n % 2 ? -1 : 1, X = this.hx - p.hw; this.since = 0; p.nx = d; p.ny = 0; p.L = this.hueco(p, d, 0, p.x, p.y); if (n > this.n) { this.n = n; p.nx = -d; p.h = p.h2; this.golpea(p); p.nx = d; p.hs = p.h2; p.h2 = 4; }
    p.L = 2 * X; let hay = 0; const { B } = this; for (let i = 0; i < B.n && !hay; i++) if (this.delante(i, p, d, 0, this.hx - d * p.x)) hay = B.r[i]; p.h2 = this.sigue(p.h2, (hay ? 2 * hay + 6 : 4) + X * .5 * smooth(.72, 1, this.heat), dt * 500); p.x = d * lerp(-X + (p.hs || 4), X - p.h2, f); this.reloj(dt);
  }
  guia(dt) { const p = this.p, { B } = this; for (let i = 0; i < B.n; i++) if (Math.abs(B.y[i]) > p.hh * .8) B.vy[i] -= Math.sign(B.y[i]) * 2600 * dt; }
  dibuja(g) { const p = this.p; for (const s of [-.55, .55]) this.barra(g, -this.hx, p.hh * s, this.hx, p.hh * s, 16); }
};

/* ===== Palmada: dos placas que se encuentran en el centro ===== */
SCENES.gymclap = class extends PrensaGym {
  init() { const { R } = this; this.caja({ g: 500, v: 780, llena: .5 }); this.ritmo(); const hh = this.hy * this.o('alto', () => .6), X = this.hx - 46; for (const s of [-1, 1]) this.prensa(s * X, 0, 42, hh, -s, 0, X - 42); this.suelta(R.r(-80, 80), R.r(-150, 100), R.r(TAU), this.h0); }
  resto(p) { return super.resto(p) / 2; }
  /* las que quedan entre las dos se cogen una sola vez */
  coge(p, nx, ny, g) { if (nx > 0) super.coge(p, nx, ny, 2 * g); }
  golpea(p) { super.golpea(p); this.wf[0] = this.wf[1] = 0; if (p.nx > 0) this.fx.wave(0, 0, 40, 420, 16, this.L.ramp.cy(this.pc), .45); }
};

/* ===== Mordisco: lo mismo, de arriba y abajo ===== */
SCENES.gymbite = class extends PrensaGym {
  init() { const { R } = this; this.caja({ g: 300, v: 800, llena: .5 }); this.ritmo(); const w = this.hx * this.o('alto', () => .6), Y = this.hy - 46; for (const s of [-1, 1]) this.prensa(0, s * Y, w, 42, 0, -s, Y - 42); this.suelta(R.r(-150, 150), R.r(-80, 80), R.r(TAU), this.h0); }
  resto(p) { return super.resto(p) / 2; }
  coge(p, nx, ny, g) { if (ny > 0) super.coge(p, nx, ny, 2 * g); }
  golpea(p) { super.golpea(p); this.wf[2] = this.wf[3] = 0; if (p.ny > 0) this.fx.wave(0, 0, 40, 420, 16, this.L.ramp.cy(this.pc), .45); }
};

/* ===== Cuatro tiempos: uno, dos, tres, cuatro. Cada martillo tiene su tiempo del compás ===== */
SCENES.gymfour = class extends PrensaGym {
  init() { const { R } = this; this.caja({ g: 1200, v: 820, llena: .5 }); this.ritmo(); const n = this.n = this.o('n', () => 4), an = 2 * this.hx / n, hh = 54; for (let i = 0; i < n; i++) this.prensa(-this.hx + an * (i + .5), -this.hy + hh + 4, an / 2 - 16, hh, 0, 1, 2 * this.hy - 2 * hh - 4, { cada: this.Tp * n, off: this.Tp * (i + 1 - n) }); this.suelta(R.r(-200, 200), R.r(0, 250), R.r(TAU), this.h0); }
  empuje(p, t) { return this.t < p.off + p.cada - this.Tp ? 0 : super.empuje({ ...p }, t); }
};

/* ===== Balancín: medio techo y medio suelo se turnan ===== */
SCENES.gymswap = class extends PrensaGym {
  init() { const { R } = this; this.caja({ g: 700, v: 800, llena: .48 }); this.ritmo(); this.lleno_ = .55; const w = this.hx * .5 * this.o('alto', () => .8), hh = 52; [-1, 1].forEach((s, i) => this.prensa(s * this.hx / 2, s * (this.hy - hh - 4), w, hh, 0, -s, 2 * this.hy - 2 * hh - 4, { cada: this.Tp * 2, off: this.Tp * (i - 1) })); this.suelta(R.r(-300, -150), R.r(0, 200), R.r(TAU), this.h0); }
};

/* ===== Yunque: cuatro prensas golpean un bloque central, una por pulso, en círculo ===== */
SCENES.gymcross = class extends PrensaGym {
  init() { const { R } = this; this.caja({ g: 250, v: 800, llena: .5 }); this.ritmo(); const q = this.q0 = 105, hh = 330 * this.o('alto', () => .55); this.yun = this.placa(0, 0, q, q); [[0, 1], [-1, 0], [0, -1], [1, 0]].forEach(([nx, ny], i) => { const X = (nx ? this.hx : this.hy) - 42; this.prensa(-nx * X, -ny * X, nx ? 38 : hh, ny ? 38 : hh, nx, ny, X - 38 - q, { cada: this.Tp * 4, off: this.Tp * (i - 3) }); }); this.suelta(R.r(-60, 60), -this.hy * .5, R.r(TAU), this.h0); }
  golpea(p) { super.golpea(p); this.yun.f = 1; for (let k = 0; k < 4; k++) this.wf[k] = Math.max(0, this.wf[k] - .5); }
  empuje(p, t) { return this.t < p.off + p.cada - this.Tp ? 0 : super.empuje(p, t); }
  pinta(g, p) { if (p !== this.yun) return this.metal(g, p); const k = 1 + .05 * this.bt, q = { ...p, hw: p.hw * k, hh: p.hh * k }; this.metal(g, q); g.disc(p.x, p.y, 52 * k, this.colP()); g.disc(p.x, p.y, 34 * (1 + .2 * this.bt), mixL(this.L.ramp.cy(this.pc), [1, 1, 1], .3 * clamp(this.bt))); }
};

/* ===== Altavoz: el cono del centro se hincha con cada bombo y aprieta contra el aro ===== */
SCENES.gymwoof = class extends Gym(SCENES.pressdisc) {
  init() { const { R } = this; this.caja({ v: 700, g: 200, area: PI * 490 * 490, llena: .5 }); this.Rw = 500; this.ritmo(); this.r00 = this.o('rd', () => 150); this.rim = new Rim(this.Rw); this.D = { x: 0, y: 0, px: 0, py: 0, vx: 0, vy: 0, R: this.r00, hw: 0, hh: 0, f: 0, g: 0, off: 0 }; this.P.push(this.D); this.n = 0; this.vr = 0; this.suelta(R.r(230, 330) * R.sign(), R.r(-100, 100), R.r(TAU), this.h0); }
  mueve(dt) {
    const p = this.D, { B, Rw } = this; this.since = 0; this.rim.step(dt); let s = 0; for (let i = 0; i < B.n; i++) s += B.r[i] ** 2; const cab = Math.sqrt(Math.max(this.r00 ** 2, Rw * Rw - s / .74)), R1 = Math.max(this.r00 + 40, Math.min(cab, Rw - 2 * this.rb - 18)), a = p.R; p.cada = this.Tp; p.R = lerp(this.r00, R1, this.empuje(p, this.t)); this.vr = (p.R - a) / dt; p.g += dt * .25;
    const n = Math.floor(this.t / this.Tp + 1e-6); if (n > this.n) { this.n = n; p.f = 1; const l = []; for (let i = 0; i < B.n; i++) { const d = Math.hypot(B.x[i], B.y[i]) || 1; l.push([i, B.x[i] / d, B.y[i] / d]); } this.pilladas = l; for (let k = 0; k < 10; k++) this.rim.hit(k * TAU / 10, this.S.drama() ? 230 : 120); this.shake(this.S.drama() ? 11 : 6); this.fx.wave(0, 0, p.R, Rw, 14, this.L.ramp.cy(this.pc), .3); }
    this.reloj(dt);
  }
  guia() { }
  empuja(i, p, x, y, nx, ny) { super.empuja(i, p, x, y, nx, ny); const { B } = this, w = B.vx[i] * nx + B.vy[i] * ny, m = Math.min(1500, this.vr * 1.05 + 60); if (w < m) { B.vx[i] += nx * (m - w); B.vy[i] += ny * (m - w); } }
  dibuja() { }
  pinta(g, p) { const { L } = this, c = this.colP(), hot = mixL(L.ramp.cy(this.pc), [1, 1, 1], Math.max(0, p.f) * .5), k = p.R, d = L.light ? mixL(c, [1, 1, 1], .25) : mixL(c, L.bg0, .72); g.shadow(0, 0, k, .3); g.glow(0, 0, k * 1.4, hot, .1 + .25 * clamp(this.bt)); g.disc(p.x, p.y, k, c); g.disc(p.x, p.y, k - 10, d); for (const [q, w] of [[.84, 9], [.66, 7]]) g.ring(p.x, p.y, k * q, w, hot, .8); for (let i = 0; i < 8; i++) { const a = p.g + i * TAU / 8; g.disc(p.x + Math.cos(a) * k * .93, p.y + Math.sin(a) * k * .93, 5, hot); } g.disc(p.x, p.y, k * .4, c); g.disc(p.x, p.y, k * .34, hot); g.disc(p.x - k * .09, p.y - k * .1, k * .1, [1, 1, 1], .35); }
};

/* ===== Ecualizador: las barras pares e impares se turnan para golpear el techo ===== */
SCENES.gymeq = class extends PrensaGym {
  init() {
    const { R } = this; this.caja({ g: 900, v: 820, r: 30, llena: .44 }); this.ritmo(); this.lleno_ = .62; const n = this.n = this.o('n', () => 6), an = 2 * this.hx / n, H = this.hy; this.as = 34;
    for (let i = 0; i < n; i++) this.prensa(-this.hx + an * (i + .5), H + H - this.as, an / 2 - 9, H, 0, -1, 2 * H - this.as, { cada: this.Tp * 2, off: this.Tp * (i % 2 - 1) }); this.suelta(R.r(-200, 200), -100, R.r(TAU), this.h0);
  }
  /* cada barra es como un pistón: las bolas de encima salen por el techo hacia los huecos de al lado */
  dibuja() { }
  pinta(g, p) { const top = lerp(p.py, p.y, g.a) - p.hh, h = this.hy - top, { L } = this, f = Math.max(0, p.f), k = Math.max(1, Math.floor(h / 46)), c = this.colP(); g.box(p.x, top + h / 2, p.hw * 2, h, 0, 12, L.light ? mixL(c, [1, 1, 1], .2) : mixL(c, L.bg1, .45)); for (let j = 0; j < k; j++) { const y = this.hy - 24 - j * 46, q = mixL(L.ramp.cy(this.pc + j * .045), [1, 1, 1], f * .45); g.box(p.x, y, p.hw * 2 - 18, 32, 0, 8, q, .92); if (!L.light && j === k - 1) g.glow(p.x, y, 120, q, .25 + f * .4); } g.box(p.x, top + 7, p.hw * 2, 14, 0, 7, mixL(L.ink, [1, 1, 1], f)); }
};

/* ===== Barra de pesas: sube y baja; arriba, golpe; abajo, golpe ===== */
SCENES.gymbar = class extends PrensaGym {
  init() { const { R } = this; this.caja({ g: 500, v: 800, llena: .48 }); this.ritmo(); const rd = this.rd = this.o('rd', () => 104); this.n = 0; this.y1 = this.hy - rd - 4; this.bar = this.placa(0, -this.y1, 330, 17); this.dis = [-1, 1].map(s => this.placa(s * 330, -this.y1, 62, rd)); this.h1 = this.h2 = 0; this.suelta(R.r(-200, 200), R.r(0, 200), R.r(TAU), this.h0); }
  mueve(dt) {
    const { B } = this, u = this.t / this.Tp, n = Math.floor(u + 1e-6), f = u - n, d = n % 2 ? -1 : 1; this.since = 0; if (n > this.n) { this.n = n; this.h1 = this.h2; for (const p of this.P) { p.nx = 0; p.ny = -d; p.f = 1; p.h = this.hy - Math.abs(p.y) - p.hh; this.coge(p, 0, -d, p.h); this.chispas(p); } this.wf[d < 0 ? 2 : 3] = 1; this.shake(this.S.drama() ? 11 : 6); }
    const p = this.dis[0]; let r = 0; for (let i = 0; i < B.n && !r; i++) for (const q of this.dis) if (this.delante(i, q, 0, d, 2 * this.hy)) r = B.r[i]; this.h2 = this.sigue(this.h2, (r ? 2 * r + 4 : 0) + this.hy * .42 * smooth(.72, 1, this.heat), dt * 600); const y = d * lerp(-this.y1 + this.h1, this.y1 - this.h2, easeBar(f)); for (const q of this.P) q.y = y; this.reloj(dt);
  }
  guia(dt) { const { B } = this; for (let i = 0; i < B.n; i++) if (Math.abs(B.x[i]) > 380) B.vx[i] -= Math.sign(B.x[i]) * 1500 * dt; }
  dibuja(g) { for (const s of [-1, 1]) this.barra(g, s * 200, -this.hy, s * 200, this.hy, 12); }
  pinta(g, p) {
    if (p !== this.bar) return; const { L } = this, y = lerp(p.py, p.y, g.a), f = Math.max(0, p.f), c = this.colP(), hot = mixL(L.ramp.cy(this.pc), [1, 1, 1], f * .5), m = mixL(L.ink, [1, 1, 1], .2); if (!L.light) g.box(0, y, 860, 120, 0, 60, hot, .06 + f * .12, L.dark ? .8 : .3); g.box(0, y, 860, 26, 0, 13, m); g.box(0, y, 300, 34, 0, 10, mixL(m, L.bg1, .55));
    for (const s of [-1, 1]) [[-34, 1, 48], [20, .8, 40], [58, .56, 26]].forEach(([x, k, w], i) => { const X = s * (330 + x), h = this.rd * 2 * k; g.box(X, y, w, h, 0, 14, i === 1 ? hot : c); g.box(X, y, w - 14, h - 22, 0, 8, i === 1 ? mixL(hot, c, .25) : hot, i === 1 ? 1 : .8); });
  }
};
const easeBar = f => f < .5 ? 2 * f * f * .6 + f * .4 : 1 - (2 * (1 - f) * (1 - f) * .6 + (1 - f) * .4);
