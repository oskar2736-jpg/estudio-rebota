/* scenes10.js: mazas y rarezas. Misma idea que las prensas (bola aplastada, bola que se duplica en el acto),
   pero con cosas redondas o alargadas que se balancean, giran, muerden o reptan, siempre al mismo paso. */
'use strict';

/* vaivén de -1 a 1 a velocidad constante */
const vaiven = u => 2 * Math.abs(mod(u, 2) - 1) - 1;

class Rara extends Prensa {
  /* objeto redondo de radio R; con L, es una barra que va de a0 a L desde (x, y) en la dirección g. */
  cosa(x, y, R, o = {}) { const p = { x, y, px: x, py: y, vx: 0, vy: 0, hw: 0, hh: 0, R, L: 0, a0: 0, f: 0, g: 0, pg: 0, w: 0, ...o }; p.pg = p.g; this.P.push(p); return p; }
  /* sitio que se deja libre junto a la pared: menos de lo que mide una bola, para que la que quede en medio salga aplastada (y se escurra por el lado) */
  get aire() { return this.rb; }
  update(dt) { for (const p of this.P) { p.pg = p.g; p.w = 0; } super.update(dt); }
  mueve(dt) { this.anda(dt); for (const p of this.P) p.w = (p.g - p.pg) / dt; if (this.B.n < 9 || this.since > 2) this.atrae(dt); }
  /* sitio de la pared contra el que va a apretar el objeto p */
  cita(p) { const { hx, hy } = this, m = this.rb, d = Math.hypot(p.vx, p.vy); if (d < 1) return [p.x, hy - m]; const vx = p.vx / d, vy = p.vy / d, a = vx ? ((vx > 0 ? hx : -hx) - p.x) / vx : 1e9, b = vy ? ((vy > 0 ? hy : -hy) - p.y) / vy : 1e9, k = Math.min(a, b); return [clamp(p.x + vx * k, m - hx, hx - m), clamp(p.y + vy * k, m - hy, hy - m)]; }
  /* con pocas bolas, o si hace rato que no pilla ninguna, las va desviando poco a poco hacia donde va a apretar */
  atrae(dt) { const { B, P } = this, K = (Math.min(4200, 1500 + 700 * this.since) + 1500 * clamp(this.since - 5, 0, 8)) * dt; for (let i = 0; i < Math.min(B.n, 6); i++) { let m = 1e9, X = 0, Y = 0; for (const p of P) { const [x, y] = this.cita(p, i), d = Math.hypot(x - B.x[i], y - B.y[i]); if (d < m) { m = d; X = x; Y = y; } } const s = Math.min(900, m * 5), l = m || 1, ax = (X - B.x[i]) / l * s - B.vx[i], ay = (Y - B.y[i]) / l * s - B.vy[i], a = Math.hypot(ax, ay) || 1, k = Math.min(1, K / a); B.vx[i] += ax * k; B.vy[i] += ay * k; } }
  toca(i, p) {
    const { B, hx, hy } = this, r = B.r[i], l = r + p.R; let cx = p.x, cy = p.y, vx = p.vx, vy = p.vy;
    if (p.L) { const c = Math.cos(p.g), s = Math.sin(p.g), u = clamp((B.x[i] - cx) * c + (B.y[i] - cy) * s, p.a0, p.L); cx += c * u; cy += s * u; vx -= s * u * p.w; vy += c * u * p.w; }
    const dx = B.x[i] - cx, dy = B.y[i] - cy, d = Math.hypot(dx, dy); if (d >= l) return; const nx = d ? dx / d : 0, ny = d ? dy / d : -1; let X = cx + nx * l, Y = cy + ny * l;
    /* si la sacaría de la caja, la desliza por la pared hasta que quepa */
    const mx = hx - r, my = hy - r; if (Math.abs(X) > mx) { X = Math.sign(X) * mx; Y = cy + (Math.sign(Math.abs(dy) > 4 ? dy : -cy) || 1) * Math.sqrt(Math.max(0, l * l - (X - cx) ** 2)); } if (Math.abs(Y) > my) { Y = Math.sign(Y) * my; X = clamp(cx + (Math.sign(Math.abs(dx) > 4 ? dx : -cx) || 1) * Math.sqrt(Math.max(0, l * l - (Y - cy) ** 2)), -mx, mx); }
    this.empuja(i, { vx, vy, de: p }, X, Y, nx, ny);
  }
  golpe(p, k = .6) { this.S.fx('thud', k, p.x / 500); }
  /* bola más cercana a (x, y) */
  cerca(x, y) { const { B } = this; let b = -1, m = 1e9; for (let i = 0; i < B.n; i++) { const d = Math.hypot(B.x[i] - x, B.y[i] - y); if (d < m) { m = d; b = i; } } return b; }
  empieza(x, y) { this.suelta(x, y, this.R.r(TAU), this.h0); }

  /* --- dibujo --- */
  /* la caja aparece ya a su tamaño, para que nada quede fuera al empezar */
  marco(g, e) { super.marco(g, 1, e); }
  en(g, p) { return [lerp(p.px, p.x, g.a), lerp(p.py, p.y, g.a), lerp(p.pg, p.g, g.a)]; }
  hot(f = 0) { return mixL(this.L.ramp.cy(this.pc), [1, 1, 1], f * .6); }
  fondo() { const { L } = this, c = this.colP(); return L.light ? mixL(c, [1, 1, 1], .25) : mixL(c, L.bg0, .72); }
  cadena(g, x0, y0, x1, y1, w = 24) { const { L } = this, c = mixL(this.colP(), L.bg0, L.light ? .2 : .25), d = Math.hypot(x1 - x0, y1 - y0) || 1, n = Math.max(1, Math.round(d / (w * 1.5))), ux = (x1 - x0) / n, uy = (y1 - y0) / n, k = w * .2; for (let i = 0; i < n; i++) { const x = x0 + ux * (i + .5), y = y0 + uy * (i + .5), h = i % 2 ? .5 : .32; g.line(x - ux * h, y - uy * h, x + ux * h, y + uy * h, i % 2 ? w * .42 : w, c, 1); if (!(i % 2)) g.line(x - ux * .2, y - uy * .2, x + ux * .2, y + uy * .2, k * 1.6, this.fondo(), 1); } }
  /* bola de pinchos */
  pinchos(g, x, y, r, a, f, n = 12) {
    const { L } = this, c = this.colP(), hot = this.hot(f), s = r * .3; g.shadow(x, y, r, .3); g.glow(x, y, r * 1.6, hot, .12 + f * .3); for (let i = 0; i < n; i++) { const q = a + i * TAU / n; g.box(x + Math.cos(q) * r * .84, y + Math.sin(q) * r * .84, s, s, q + PI / 4, 3, i % 2 ? hot : c); }
    g.disc(x, y, r * .84, c); g.disc(x, y, r * .84 - 8, this.fondo()); for (let i = 0; i < 6; i++) { const q = a + i * TAU / 6 + .26; g.disc(x + Math.cos(q) * r * .5, y + Math.sin(q) * r * .5, r * .1, hot); } g.disc(x, y, r * .17, hot);
  }
  pinta(g, p) { const [x, y, a] = this.en(g, p); this.pinchos(g, x, y, p.R, a, Math.max(0, p.f)); }
}

/* ===== Maza: cuelga de una cadena y barre la caja de lado a lado ===== */
SCENES.mace = class extends Rara {
  init() { const { R } = this; this.caja({ r: 36, T: 28, kids: 3 }); this.D = this.cosa(0, 0, this.o('rd', () => 125)); this.u = R.r(.2, .8) + R.i(0, 1); this.pon(); this.D.px = this.D.x; this.D.py = this.D.y; this.empieza(R.r(-300, 300), 380); }
  pon() { const p = this.D, L = 2 * this.hy - p.R - this.aire, A = Math.asin((this.hx - p.R - this.aire) / L), a = A * vaiven(this.u); p.x = L * Math.sin(a); p.y = L * Math.cos(a) - this.hy; p.g = -a * 1.6; }
  anda(dt) { const u = this.u; this.u = this.gira(this, u, .72 / this.vel, dt); this.pon(); if (Math.floor(u) !== Math.floor(this.u)) this.golpe(this.D); }
  dibuja(g) { const [x, y] = this.en(g, this.D); this.cadena(g, 0, -this.hy, x, y, 34); g.disc(0, -this.hy, 26, this.colP()); }
};

/* ===== Tres mazas: del mismo gancho, cada una a su ritmo ===== */
SCENES.maces = class extends Rara {
  init() { const { R } = this; this.caja({ r: 32, T: 28, kids: 3 }); const r = this.o('rd', () => 74); [[300, .5], [600, .68], [0, .9]].forEach(([L, s]) => this.cosa(0, 0, r, { Lc: L, s, u: R.r(2) })); for (const p of this.P) { this.pon(p); p.px = p.x; p.py = p.y; } this.empieza(R.r(-300, 300), 400); }
  pon(p) { if (p.s === .9) p.Lc = 2 * this.hy - p.R - this.aire; const a = Math.min(1.25, Math.asin(clamp((this.hx - p.R - this.aire) / p.Lc))) * vaiven(p.u); p.x = p.Lc * Math.sin(a); p.y = p.Lc * Math.cos(a) - this.hy; p.g = -a * 1.6; }
  anda(dt) { for (const p of this.P) { const u = p.u; p.u = this.gira(p, u, p.s / this.vel, dt, .5); this.pon(p); if (Math.floor(u) !== Math.floor(p.u)) this.golpe(p, .3); } }
  dibuja(g) { for (const p of this.P) { const [x, y] = this.en(g, p); this.cadena(g, 0, -this.hy, x, y, 20); } g.disc(0, -this.hy, 26, this.colP()); }
};

/* ===== Demolición: la grúa va y viene, y la bola se balancea como quiere ===== */
SCENES.crane = class extends Rara {
  init() { const { R } = this; this.caja({ r: 36, T: 23, kids: 3 }); this.Lc = 760; this.tx = 0; this.d = R.sign(); this.th = -.5 * this.d; this.om = 0; this.D = this.cosa(0, 0, this.o('rd', () => 125)); this.pon(); this.D.px = this.D.x; this.D.py = this.D.y; this.ptx = 0; this.empieza(this.d * R.r(200, 380), R.r(0, 380)); }
  pon() { const p = this.D; p.x = this.tx + this.Lc * Math.sin(this.th); p.y = this.Lc * Math.cos(this.th) - this.hy; p.g = -this.th; }
  anda(dt) {
    const V = 680 * this.vel, p = this.D; this.ptx = this.tx; this.Lc = 2 * this.hy - p.R - this.aire - 70 * (1 - Math.cos(this.t * .9)); const l = this.hx - 110 - this.d * this.tx; this.tx += this.d * this.compas(this, Math.max(0, l), V, dt); if (Math.abs(this.tx) > this.hx - 110) { this.tx = this.d * (this.hx - 110); this.d *= -1; this.tg = null; this.om -= 2 * this.d * Math.min(V, 700) * Math.cos(this.th) / this.Lc; this.S.fx('tick', .3); }
    this.om += (-2400 / this.Lc * Math.sin(this.th) - this.om * .35) * dt; this.th += this.om * dt; this.pon(); const X = this.hx - p.R - this.aire; if (Math.abs(p.x) > X) { const s = Math.sign(p.x); this.th = Math.asin(clamp((s * X - this.tx) / this.Lc, -1, 1)); if (this.om * s > .3) this.golpe(p); if (this.om * s > 0) this.om *= -.75; this.pon(); }
  }
  dibuja(g) { const [x, y] = this.en(g, this.D), t = lerp(this.ptx, this.tx, g.a), Y = -this.hy; this.barra(g, -this.hx + 10, Y + 4, this.hx - 10, Y + 4, 20); this.cadena(g, t, Y + 20, x, y, 26); g.box(t, Y + 18, 130, 48, 0, 14, this.colP()); g.disc(t - 36, Y + 18, 11, this.hot()); g.disc(t + 36, Y + 18, 11, this.hot()); }
  pinta(g, p) { const [x, y, a] = this.en(g, p), f = Math.max(0, p.f), r = p.R; g.shadow(x, y, r, .3); g.glow(x, y, r * 1.5, this.hot(f), .12 + f * .3); g.disc(x, y, r, this.colP()); g.disc(x, y, r - 10, this.fondo()); g.box(x, y, r * 1.72, r * .3, a, 6, this.hot(f)); g.box(x + Math.sin(-a) * -r * .92, y - Math.cos(a) * r * .92, r * .5, r * .3, a, 8, this.colP()); g.disc(x - r * .36, y - r * .42, r * .13, mixL(this.colP(), [1, 1, 1], .5), .8); }
};

/* ===== Molinillo: mazas atadas al centro que recorren todo el borde ===== */
SCENES.flail = class extends Rara {
  init() { const { R } = this; this.caja({ r: 32, T: 28, kids: 3 }); const n = this.o('n', () => R.pick([2, 3])), r = 88 - n * 5; this.a = R.r(TAU); this.d = R.sign(); for (let i = 0; i < n; i++) this.cosa(0, 0, r, { q: i * TAU / n }); this.pon(); for (const p of this.P) { p.px = p.x; p.py = p.y; } this.empieza(R.r(-120, 120), R.r(-120, 120)); }
  pon() { for (const p of this.P) { const a = this.a + p.q, c = Math.cos(a), s = Math.sin(a), X = this.hx - p.R - this.aire, k = X / Math.pow(c ** 8 + s ** 8, 1 / 8); p.x = c * k; p.y = s * k; p.g = a * 2; } }
  cita(p, i) { const { B, hx, hy } = this, x = B.x[i], y = B.y[i], m = this.rb; return Math.abs(x) > Math.abs(y) ? [Math.sign(x) * (hx - m), y] : [x, Math.sign(y) * (hy - m)]; }
  anda(dt) { this.a = this.d * PI / 2 * this.gira(this, this.d * this.a * 2 / PI, PI / 5 / this.vel, dt); this.pon(); }
  dibuja(g) { for (const p of this.P) { const [x, y] = this.en(g, p); this.cadena(g, 0, 0, x, y, 24); } g.disc(0, 0, 34, this.colP()); g.disc(0, 0, 18, this.hot()); }
};

/* ===== Mazazo: un mazo enorme que cae a un lado y al otro ===== */
SCENES.slam = class extends Rara {
  init() { const { R } = this; this.caja({ r: 36, v: 820, T: 28, kids: 3 }); this.K = this.o('rd', () => 62); this.H = this.K * 1.75; this.u = R.r(.3, .7) + R.i(0, 1); this.D = this.cosa(0, 0, this.K, { L: this.H, a0: -this.H }); this.pon(); this.D.px = this.D.x; this.D.py = this.D.y; this.D.pg = this.D.g; this.empieza(R.sign() * R.r(200, 380), R.r(100, 380)); }
  /* el eje está a la altura justa para que la cabeza caiga plana contra el suelo */
  get eje() { return this.hy - this.H - this.K - this.aire; }
  pon() { const p = this.D, L = this.hx - this.K - 34, a = PI / 2 * vaiven(this.u); p.x = L * Math.sin(a); p.y = this.eje - L * Math.cos(a); p.g = a; }
  cita(p, i) { return [(this.B.x[i] < 0 ? -1 : 1) * (this.hx - this.K - 34), this.hy - this.rb]; }
  anda(dt) { const u = this.u, p = this.D; this.u = this.gira(this, u, .68 / this.vel, dt); this.pon(); if (Math.floor(u) !== Math.floor(this.u)) this.golpe(p, .8); }
  dibuja(g) { const [x, y] = this.en(g, this.D); const e = this.eje; this.barra(g, 0, this.hy, 0, e, 30); this.barra(g, 0, e, x, y, 44); g.disc(0, e, 36, this.colP()); g.disc(0, e, 18, this.hot()); }
  pinta(g, p) { const [x, y, a] = this.en(g, p), f = Math.max(0, p.f), w = 2 * (p.L + p.R), h = 2 * p.R, c = Math.cos(a), s = Math.sin(a); g.glow(x, y, w * .7, this.hot(f), .1 + f * .3); g.box(x, y, w, h, a, 34, this.colP()); g.box(x, y, w - 20, h - 20, a, 26, this.fondo()); for (const k of [-1, 1]) g.box(x + c * k * (w / 2 - 34), y + s * k * (w / 2 - 34), 22, h - 20, a, 6, this.hot(f)); g.box(x, y, 60, h + 16, a, 10, this.colP()); }
};

/* ===== Sierra: da vueltas a toda la caja pegada a la pared; la bola que queda entre las dos sale en dos ===== */
SCENES.saw = class extends Rara {
  init() { const { R } = this; this.caja({ r: 34, T: 17, kids: 3 }); this.d = R.sign(); this.u = R.r(4); const n = this.o('n', () => R.pick([2, 2, 3])), r = this.o('rd', () => 120); for (let i = 0; i < n; i++) this.cosa(0, 0, r, { q: i * 4 / n }); this.pon(); for (const p of this.P) { p.px = p.x; p.py = p.y; } this.empieza(R.r(-150, 150), R.r(-150, 150)); }
  pon() { for (const p of this.P) { const u = mod(this.u + p.q, 4), k = Math.floor(u), f = 2 * (u - k) - 1, hx = this.hx - p.R - this.aire, hy = this.hy - p.R - this.aire; [p.x, p.y] = k === 0 ? [f * hx, hy] : k === 1 ? [hx, -f * hy] : k === 2 ? [-f * hx, -hy] : [-hx, f * hy]; } }
  anda(dt) { this.u = this.d * this.gira(this, this.d * this.u, 1 / .9 / this.vel, dt); this.pon(); for (const p of this.P) p.g += this.d * dt * 9; }
  pinta(g, p) { const [x, y, a] = this.en(g, p), r = p.R, c = this.colP(), n = 16; g.glow(x, y, r * 1.6, this.hot(1), .2); for (let i = 0; i < n; i++) { const q = a + i * TAU / n, q2 = q + TAU / n, q3 = q + .1 * this.d + (this.d > 0 ? TAU / n * .8 : TAU / n * .2); g.tri(x + Math.cos(q) * r * .84, y + Math.sin(q) * r * .84, x + Math.cos(q2) * r * .84, y + Math.sin(q2) * r * .84, x + Math.cos(q3) * r * 1.03, y + Math.sin(q3) * r * 1.03, this.hot(.4)); } g.disc(x, y, r * .87, c); g.disc(x, y, r * .74, this.fondo()); for (let i = 0; i < 5; i++) { const q = a + i * TAU / 5; g.disc(x + Math.cos(q) * r * .48, y + Math.sin(q) * r * .48, r * .1, c); } g.disc(x, y, r * .2, this.hot()); }
};

/* ===== Guantes: dos guantes de boxeo con muelle que apuntan y sueltan el puñetazo ===== */
SCENES.glove = class extends Rara {
  init() { const { R } = this; this.caja({ r: 34, v: 740, T: 28 }); const r = this.o('rd', () => 88); for (const s of [-1, 1]) this.cosa(s * (this.hx - r * .55), R.r(-200, 200), r, { s, e: 0, x0: s * (this.hx - r * .55) }); this.k = R.i(0, 1); this.prox = this.bt ? this.cae(.5, 1) * this.vel : .5; this.d = [1, -1]; this.empieza(R.r(-150, 150), R.r(-200, 200)); }
  cita(p, i) { return [-p.s * (this.hx - this.rb), this.B.y[i]]; }
  anda(dt) {
    const { P, B } = this, V = 1750 * this.vel * dt; this.prox -= dt * this.vel; if (this.prox <= 0) { const p = P[this.k]; if (!p.e) { p.e = 1; this.lanza(p, (this.hx - p.R - this.aire + p.s * p.x) / 1750 / this.vel); this.k ^= 1; this.prox = this.bt ? (this.cae(.5 / this.vel) - this.t) * this.vel : .5; this.S.fx('whoosh', .3, p.x / 500); } }
    for (const p of P) {
      if (p.e === 1) { const X = this.hx - p.R - this.aire, x = p.x - p.s * this.compas(p, X + p.s * p.x, 1750 * this.vel, dt, .5); if (-p.s * x >= X) { p.x = -p.s * X; p.e = 2; p.tg = null; this.golpe(p, .5); } else p.x = x; }
      else if (p.e === 2) { p.x += p.s * V; if (p.s * (p.x - p.x0) >= 0) { p.x = p.x0; p.e = 0; } }
      else { const q = P[p.s < 0 ? 1 : 0], lim = this.hy - p.R - 8; let y = p.y; const i = this.R.n() < .02 || p.o == null || p.o >= B.n ? this.R.i(0, B.n - 1) : p.o; p.o = i; y = clamp(B.y[i] + B.vy[i] * .16, -lim, lim); const v = p.y + clamp(y - p.y, -900 * this.vel * dt, 900 * this.vel * dt); if (!q.e || Math.abs(v - q.y) > p.R * 2 + 12 || Math.abs(v - q.y) > Math.abs(p.y - q.y)) p.y = v; }
    }
  }
  /* brazo de tijera, que se estira con el guante */
  dibuja(g) { for (const p of this.P) { const [x, y] = this.en(g, p), x0 = p.s * this.hx, x1 = x + p.s * p.R * .9, d = Math.abs(x1 - x0); if ((x0 - x1) * p.s < 10) continue; const n = 7, h = 46 - d * .024, c = mixL(this.colP(), this.L.bg0, .25); for (let i = 0; i < n; i++) { const a = lerp(x0, x1, i / n), b = lerp(x0, x1, (i + 1) / n), m = i % 2 ? 1 : -1; g.line(a, y + m * h, b, y - m * h, 13, c); g.line(a, y - m * h, b, y + m * h, 13, c); g.disc((a + b) / 2, y, 8, this.hot()); } } }
  pinta(g, p) { const [x, y] = this.en(g, p), r = p.R, f = Math.max(0, p.f), c = this.L.ramp.cy(this.pc + (p.s > 0 ? .33 : 0)), k = mixL(c, [0, 0, 0], .28), w = mixL(c, [1, 1, 1], .45); g.shadow(x, y, r, .3); g.glow(x, y, r * 1.6, c, .14 + f * .3); g.box(x + p.s * r * .92, y, r * .5, r * 1.25, 0, 10, this.colP()); g.disc(x, y, r, c); g.box(x + p.s * r * .45, y, r * .9, r * 1.5, 0, r * .3, c); g.disc(x + p.s * r * .12, y - r * .5, r * .4, k); g.disc(x + p.s * r * .14, y - r * .54, r * .34, c); g.disc(x - p.s * r * .5, y - r * .3, r * .15, w, .85); g.disc(x - p.s * r * .62, y + r * .02, r * .08, w, .7); }
};

/* ===== Aletas: como en una máquina de petacos, pero no paran de aletear ===== */
SCENES.flip = class extends Rara {
  init() { const { R } = this; this.caja({ r: 30, v: 800, T: 28 }); this.u = R.r(1); const L = this.o('rd', () => 330); for (const [s, y, k] of [[-1, 250, 0], [1, 250, 1], [-1, -190, 1], [1, -190, 0]]) this.cosa(s * this.hx, y, 27, { s, k, L }); this.pon(); for (const p of this.P) p.pg = p.g; this.empieza(R.r(-200, 200), R.r(-450, -350)); }
  /* las puntas se juntan de dos en dos en el centro y luego aprietan contra el techo y el suelo, dejando siempre el mismo hueco */
  pon() { const e = this.aire, w = 27, T = (this.hy - 2 * w - 1.5 * e) / 2; for (const p of this.P) { p.y = Math.sign(p.y) * (T + w + e / 2); const a = Math.asin(Math.min(.93, T / p.L)) * vaiven(this.u + p.k); p.g = p.s < 0 ? a : PI - a; } }
  cita(p, i) { const Y = this.hy - this.rb, y = this.B.y[i]; return [p.x - p.s * p.L * .8, Math.abs(y) > Y / 2 ? Math.sign(y) * Y : 0]; }
  anda(dt) { const u = this.u; this.u = this.gira(this, u, .42 / this.vel, dt); this.pon(); if (Math.floor(u) !== Math.floor(this.u)) this.S.fx('tick', .22); }
  pinta(g, p) { const [x, y, a] = this.en(g, p), c = Math.cos(a), s = Math.sin(a), X = x + c * p.L, Y = y + s * p.L, w = p.R * 2; if (!this.L.light) g.seg(x, y, X, Y, w + 36, this.hot(), .1 * this.L.glow, .8); g.line(x, y, X, Y, w, this.colP()); g.line(x, y, X, Y, w - 18, this.fondo()); g.line(x + c * p.L * .3, y + s * p.L * .3, x + c * p.L * .92, y + s * p.L * .92, 10, this.hot()); g.disc(x, y, 42, this.colP()); g.disc(x, y, 24, this.hot()); }
};

/* ===== Hélice: gira sin parar a ras del suelo mientras se pasea de lado a lado ===== */
SCENES.blades = class extends Rara {
  init() { const { R } = this; this.caja({ r: 32, T: 28, kids: 3 }); this.d = R.sign(); this.w = R.sign(); this.L0 = this.o('rd', () => 270); const n = this.o('n', () => R.pick([2, 2, 3])); this.a = R.r(TAU); for (let i = 0; i < n; i++) this.cosa(0, 0, 25, { L: this.L0, a0: -this.L0, q: i * PI / n, i }); this.anda(0); for (const p of this.P) p.pg = p.g; this.empieza(-this.d * R.r(330, 420), R.r(-400, 400)); }
  anda(dt) { const X = Math.max(20, this.hx - this.L0 - 25 - this.aire); this.a = this.w * PI * (this.gira(this, this.w * this.a / PI - .5, PI / 4.6 / this.vel, dt) + .5); for (const p of this.P) { p.y = this.hy - this.L0 - 25 - this.aire; p.x += this.d * dt * this.vel * 230; p.g = this.a + p.q; } const x = this.P[0].x; if (x * this.d > X) { for (const p of this.P) p.x = this.d * X; this.d *= -1; this.S.fx('tick', .3); } }
  cita(p) { return [clamp(p.x + p.vx * .3, -this.hx + 60, this.hx - 60), this.hy - this.rb]; }
  dibuja(g) { const y = this.en(g, this.P[0])[1]; this.barra(g, -this.hx, y, this.hx, y, 18); }
  pinta(g, p) { const [x, y, a] = this.en(g, p), c = Math.cos(a) * p.L, s = Math.sin(a) * p.L, w = p.R * 2; if (!this.L.light) g.seg(x - c, y - s, x + c, y + s, w + 40, this.hot(), .1 * this.L.glow, .8); g.line(x - c, y - s, x + c, y + s, w, this.colP()); g.line(x - c, y - s, x + c, y + s, w - 16, this.fondo()); for (const k of [-1, 1]) g.line(x + c * k * .62, y + s * k * .62, x + c * k, y + s * k, w - 16, this.hot()); if (p.i === this.P.length - 1) { g.disc(x, y, 46, this.colP()); g.disc(x, y, 27, this.hot()); } }
};

/* ===== Yoyó: sale disparado del centro hacia una bola y vuelve por su cuerda ===== */
SCENES.yoyo = class extends Rara {
  init() { const { R } = this; this.caja({ r: 34, T: 28, kids: 3 }); this.D = this.cosa(0, 0, this.o('rd', () => 92)); this.a = 0; this.e = 1; this.empieza(R.r(-1, 1) > 0 ? 350 : -350, R.r(-300, 300)); this.apunta(); }
  apunta() { const { B, R } = this, i = R.i(0, B.n - 1), t = Math.min(.3, Math.hypot(B.x[i], B.y[i]) / 1500 / this.vel); this.a = Math.atan2(B.y[i] + B.vy[i] * t, B.x[i] + B.vx[i] * t); }
  anda(dt) { const p = this.D, c = Math.cos(this.a), s = Math.sin(this.a), M = (this.hx - p.R - this.aire) / Math.max(Math.abs(c), Math.abs(s)); let d = Math.hypot(p.x, p.y); d += this.e * this.compas(p, this.e > 0 ? Math.max(0, M - d) : d, 2000 * this.vel, dt, this.e > 0 ? 1 : .5); if (d >= M) { d = M; this.e = -1; p.tg = null; this.golpe(p, .4); } else if (d <= 0) { d = 0; this.e = 1; p.tg = null; this.apunta(); } const C = Math.cos(this.a), S = Math.sin(this.a); p.x = C * d; p.y = S * d; p.g += dt * 14 * this.e; }
  dibuja(g) { const [x, y] = this.en(g, this.D); g.line(0, 0, x, y, 8, this.colP(), .9); g.disc(0, 0, 22, this.colP()); }
  pinta(g, p) { const [x, y, a] = this.en(g, p); disco(this, g, x, y, p.R, a, Math.max(0, p.f)); }
};

/* ===== Tragón: un bicho que va de lado a lado; muerde las bolas contra la pared y de cada una salen dos ===== */
SCENES.eater = class extends Rara {
  init() { const { R } = this; this.caja({ r: 34, T: 28, kids: 3 }); this.d = R.sign(); const r = this.o('rd', () => 112); this.D = this.cosa(-this.d * (this.hx - r - 90), 0, r); this.boca = 0; this.empieza(this.d * R.r(100, 300), R.r(-300, 300)); }
  anda(dt) { const p = this.D, { B } = this, X = this.hx - p.R - this.aire, Y = this.hy - p.R - this.aire, i = this.presa({ ...p, hw: 0, hh: 0 }, this.d, 0), y = i >= 0 ? clamp(B.y[i], -Y, Y) : 0; p.x += this.d * this.compas(p, Math.max(0, X - p.x * this.d), 1150 * this.vel, dt); p.y += clamp(y - p.y, -720 * this.vel * dt, 720 * this.vel * dt); if (p.x * this.d >= X) { p.x = this.d * X; this.d *= -1; p.tg = null; this.golpe(p, .4); } }
  pinta(g, p) {
    const { L } = this, [x, y] = this.en(g, p), r = p.R, d = this.d, m = .12 + .55 * Math.abs(Math.sin(this.t * (this.bt ? PI / this.bt : 9 * this.vel))), c = this.L.ramp.cy(this.pc), k = mixL(c, [0, 0, 0], .8), n = 40, xs = [], ys = []; g.shadow(x, y, r, .3); g.glow(x, y, r * 1.6, c, .16); for (let i = 0; i <= n; i++) { const a = m + (TAU - 2 * m) * i / n; xs.push(x + Math.cos(a) * r * d); ys.push(y + Math.sin(a) * r); }
    const ox = x - d * r * .18; g.disc(x, y, r - 3, k); for (let i = 0; i < n; i++) g.tri(ox, y, xs[i], ys[i], xs[i + 1], ys[i + 1], c); g.disc(x - d * r * .3, y, r * .62, c);
    for (const s of [-1, 1]) for (let j = 0; j < 3; j++) { const q = .5 + j * .19, e = q + .17, h = r * .13, X = u => ox + (x + Math.cos(m) * r * d - ox) * u, Y = u => y + s * Math.sin(m) * r * u; g.tri(X(q), Y(q), X(e), Y(e), X((q + e) / 2) + d * h * .3, Y((q + e) / 2) - s * h, [1, 1, 1]); }
    const ex = x + d * r * .1, ey = y - r * .55; g.disc(ex, ey, r * .21, [1, 1, 1]); g.disc(ex + d * r * .07, ey + r * .02, r * .1, [.04, .04, .07]);
  }
};

/* ===== Serpiente: repta detrás de las bolas y duplica la que aplasta contra la pared ===== */
SCENES.snake = class extends Rara {
  init() { const { R } = this; this.caja({ r: 32, v: 680, T: 25, kids: 3 }); const n = this.n = this.o('n', () => R.i(9, 13)); this.a = R.r(TAU); this.H = []; for (let i = 0; i < n; i++) this.cosa(0, 0, i ? lerp(52, 24, i / n) : 70); for (let i = 0; i < 700; i++) this.H.push([Math.sin(i * .02) * 200, Math.cos(i * .02) * 200]); this.D = this.P[0]; [this.D.x, this.D.y] = this.H[0]; this.a = 0; this.sigueN(); for (const p of this.P) { p.px = p.x; p.py = p.y; } this.empieza(R.sign() * 400, R.sign() * 400); }
  /* cada anillo va por donde pasó la cabeza; H guarda el camino con un punto cada 4 de recorrido */
  sigueN() { const { P, H } = this; let s = 0; for (let i = 1; i < P.length; i++) { s += (P[i - 1].R + P[i].R) * .82; const k = s / 4, j = Math.min(H.length - 2, Math.floor(k)), f = Math.min(1, k - j); P[i].x = lerp(H[j][0], H[j + 1][0], f); P[i].y = lerp(H[j][1], H[j + 1][1], f); } }
  anda(dt) {
    const p = this.D, { B, H } = this, X = this.hx - p.R - this.aire, V = 860 * this.vel * dt, i = this.cerca(p.x + Math.cos(this.a) * 150, p.y + Math.sin(this.a) * 150); let q = this.a; if (i >= 0) q = Math.atan2(clamp(B.y[i], -X, X) - p.y, clamp(B.x[i], -X, X) - p.x); q += Math.sin(this.t * (this.bt ? PI / this.bt : 7)) * .55; this.a += clamp(angDiff(q, this.a), -7 * this.vel * dt, 7 * this.vel * dt);
    p.x += Math.cos(this.a) * V; p.y += Math.sin(this.a) * V; if (Math.abs(p.x) > X) { p.x = Math.sign(p.x) * X; this.a = Math.atan2(Math.sin(this.a) || 1, -Math.sign(p.x) * .35); } if (Math.abs(p.y) > X) { p.y = Math.sign(p.y) * X; this.a = Math.atan2(-Math.sign(p.y) * .35, Math.cos(this.a) || 1); } p.g = this.a;
    for (let k = 0; k < 40; k++) { const [x, y] = H[0], d = Math.hypot(p.x - x, p.y - y); if (d < 4) break; H.unshift([x + (p.x - x) / d * 4, y + (p.y - y) / d * 4]); H.pop(); } this.sigueN();
  }
  render(g) { this.P.reverse(); super.render(g); this.P.reverse(); }
  pinta(g, p) {
    const [x, y, a] = this.en(g, p), i = this.P.length - 1 - this.P.indexOf(p), c = this.L.ramp.cy(this.pc + i * .045), r = p.R; if (!i) g.glow(x, y, r * 1.7, c, .2); g.disc(x, y, r, mixL(c, [0, 0, 0], .35)); g.disc(x, y, r - 6, c); if (i) { g.disc(x, y, r * .42, mixL(c, [1, 1, 1], i % 2 ? .45 : .15), .8); return; }
    const C = Math.cos(a), S = Math.sin(a), l = r * (1.25 + .25 * Math.sin(this.t * 22)); g.line(x + C * r * .8, y + S * r * .8, x + C * l, y + S * l, 7, [1, .25, .35]); for (const s of [-1, 1]) { g.line(x + C * l, y + S * l, x + C * (l + 16) - S * s * 12, y + S * (l + 16) + C * s * 12, 6, [1, .25, .35]); const X = x + C * r * .32 - S * s * r * .45, Y = y + S * r * .32 + C * s * r * .45; g.disc(X, Y, r * .27, [1, 1, 1]); g.disc(X + C * r * .09, Y + S * r * .09, r * .13, [.04, .04, .07]); }
  }
};
