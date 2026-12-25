/* scenes9.js: prensas. Algo pesado va de lado a lado (o cae) siempre a la misma velocidad. Cuando deja una bola sin sitio
   contra la pared, no la aplasta: la bola se duplica en el acto y la prensa da la vuelta. El caos lo ponen las bolas. */
'use strict';

class Prensa extends Arena {
  /* caja de 2·hx por 2·hy. N: bolas hasta reventar; kids: en cuántas se convierte cada bola pillada; r0 y r1: tamaño al empezar y al acabar.
     r1 sale de N y de llena (parte de la caja que ocupan las bolas), para que al final casi no quepa ninguna más */
  caja(o = {}) {
    const { R } = this; this.setup({ r: o.r || 34, v: o.v || 760, g: o.g ?? 500, max: 1300, spread: .3 }); this.hx = 492; this.hy = 505; const nb = R.i(400, 500), fijo = this.O.N; this.N = fijo ?? Math.min(1200, Math.round(nb / this.tb ** 2)); this.kids = this.o('kids', () => o.kids || 2); this.vel = this.o('vel', () => 1); this.r0 = this.br; this.r1 = Math.min(this.r0, Math.sqrt((o.llena || .7) * (o.area || 4 * this.hx * this.hy) / PI / (fijo ?? nb)) * this.tb); this.rb = this.r0; this.P = []; this.golpes = 0; this.nue = 0; this.since = 0; this.hs = R.sign() * R.r(.035, .07); this.T = (o.T || 30) * 1.35; this.wf = new Float32Array(4); this.pc = this.h0 + .5;
  }
  placa(x, y, hw, hh, o = {}) { const p = { x, y, hw, hh, px: x, py: y, vx: 0, vy: 0, ox: x, oy: y, f: 0, u: 0, ...o }; this.P.push(p); return p; }
  suma() { return this.B.n; }
  /* bola con velocidad, dentro de la caja */
  suelta(x, y, a, c, r = this.rb) { const { B } = this, i = this.ball(clamp(x, -this.hx + r, this.hx - r), clamp(y, -this.hy + r, this.hy - r), a, c); if (i >= 0) B.r[i] = r; return i; }

  /* hueco entre la cara de la placa que mira hacia (nx, ny) y lo que tenga enfrente: la pared u otra placa */
  hueco(p, nx, ny, x, y) {
    if (nx) { const c = p.x + nx * p.hw; let g = nx > 0 ? this.hx - c : c + this.hx; for (const q of this.P) if (q !== p && Math.abs(y - q.y) < q.hh) { const d = nx > 0 ? q.x - q.hw - c : c - q.x - q.hw; if (d > -40 && d < g) g = d; } return Math.max(0, g); }
    const c = p.y + ny * p.hh; let g = ny > 0 ? this.hy - c : c + this.hy; for (const q of this.P) if (q !== p && Math.abs(x - q.x) < q.hw) { const d = ny > 0 ? q.y - q.hh - c : c - q.y - q.hh; if (d > -40 && d < g) g = d; } return Math.max(0, g);
  }
  /* ¿está la bola i en el hueco g que hay delante de la placa? */
  delante(i, p, nx, ny, g) { const { B } = this, a = (B.x[i] - p.x) * nx + (B.y[i] - p.y) * ny - (nx ? p.hw : p.hh), l = nx ? Math.abs(B.y[i] - p.y) - p.hh : Math.abs(B.x[i] - p.x) - p.hw; return l < 0 && a > -B.r[i] && a < g + B.r[i]; }
  /* sitio que hay que dejarles a las bolas de delante para no aplastarlas */
  cabe(p, nx, ny, g) { const { B } = this; let r = 0; for (let i = 0; i < B.n; i++) if (B.r[i] > r && this.delante(i, p, nx, ny, g)) r = B.r[i]; return r ? 2 * r + 6 : 4; }
  /* adelanta la placa d; si se queda sin sitio, duplica lo que tenga delante y devuelve true para que dé la vuelta */
  avanza(p, nx, ny, d, k = 1) {
    const g = this.hueco(p, nx, ny, p.x, p.y), l = g - this.cabe(p, nx, ny, g), m = Math.max(0, Math.min(d, l)); p.x += nx * m; p.y += ny * m; if (l > d) return false; this.pilla(p, nx, ny, g - m); this.tope(p, nx, ny, g - m < 8 ? k : k * .5, g - m < 8); return true;
  }
  pilla(p, nx, ny, g) { const { B } = this; for (let i = B.n - 1; i >= 0; i--) if (2 * B.r[i] + 34 >= g && this.delante(i, p, nx, ny, g)) this.dobla(i, nx, ny); }
  hijo() { return this.rb; }
  cuantas() { return this.kids; }
  /* parte del vídeo que ha pasado, de 0 a 1 */
  marcha() { return this.t / this.T; }
  /* cuántas bolas caben ya en la caja. Las primeras, todas las que salgan; luego se va llenando poco a poco hasta N al final */
  cupo() {
    const F = Math.min(60, this.N * .4), c = clamp(this.marcha()); if (this.c1 === undefined) { if (this.B.n < F) return this.N; this.c1 = Math.min(c, .9); }
    return F * Math.pow(this.N / F, clamp((c - this.c1) / (1 - this.c1)));
  }
  /* algo toca la bola i: si es un toque nuevo, se duplica SIEMPRE. Mientras siguen pegadas es el mismo toque. (nx, ny): hacia la pared */
  roza(i, nx, ny, k) { const { B, t } = this, ya = B.kt[i] > 0 && t - B.kt[i] < .1; B.kt[i] = t; if (!ya) this.dobla(i, nx, ny, k); }
  /* la bola i se convierte en varias al momento; (nx, ny) mira hacia la pared contra la que estaba. Las que ya no caben salen
     volando fuera de la caja: así cada golpe duplica y el vídeo no se llena en cuatro segundos */
  dobla(i, nx, ny, k = 1) {
    const { R, B, t } = this; if (this.mode || (B.a[i] > 0 && t - B.a[i] < .1)) return;      // recién nacida: es el mismo golpe
    const n = Math.max(2, Math.round(this.cuantas(i))), q0 = Math.max(0, Math.min(B.max - B.n, Math.ceil(Math.min(this.N + 6, this.cupo() + 1)) - B.n)), r = this.hijo(i, n), x = B.x[i], y = B.y[i], c = B.c[i], l = Math.hypot(nx, ny) || 1, v = this.v * k; this.nue++; this.dup = (this.dup || 0) + 1; this.sx = (this.sx || 0) + x;
    for (let j = 0; j < n; j++) {
      const f = (j + .5) / n * 2 - 1, a = Math.atan2(-ny, -nx) + f * 1.9 + R.r(-.15, .15), d = f * r * Math.min(n, 5), X = x + ny / l * d, Y = y - nx / l * d, h = c + this.hs * j * R.r(.7, 1.5); let q = i;
      if (j > q0) { this.sale(x, y, r, h); continue; }
      if (j) { q = this.suelta(X, Y, a, h, r); if (q < 0) { this.sale(x, y, r, h); continue; } } else { B.r[i] = r; B.x[i] = clamp(X, r - this.hx, this.hx - r); B.y[i] = clamp(Y, r - this.hy, this.hy - r); }
      B.a[q] = B.kt[q] = t; B.vx[q] = Math.cos(a) * v; B.vy[q] = Math.sin(a) * v; B.b[q] = 1;
    }
    if (B.n < 40) { this.fx.wave(x, y, r * .8, r * 2.6 + 24, 6, this.L.ramp.cy(c), .4); this.fx.burst(x, y, 6, 380, 5, this.L.ramp.cy(c), .4); }
  }
  /* la gemela que no cabe: salta fuera de la caja */
  sale(x, y, r, c) { const { R } = this, a = Math.atan2(y, x) + R.r(-.5, .5), v = R.r(1300, 2000); this.fx.add(0, x, y, Math.cos(a) * v, Math.sin(a) * v - 250, r, r, 0, 0, this.L.ramp.cy(c), R.r(.75, 1), 900, 0); }
  /* un solo sonido y una sacudida por golpe, pille las bolas que pille */
  suena() { if (this.t - (this.ts ?? -1) < .1) { this.nue = this.sx = 0; this.since = 0; return; } this.ts = this.t; const n = this.nue, s = this.sx / n / 500; this.nue = this.sx = 0; this.since = 0; this.golpes++; this.shake(3 + Math.min(6, n * .8)); this.S.fx('pop', .7, s); this.S.step(this.golpes % 12 + 3, 1, s); }

  /* choca la bola i con la placa p */
  toca(i, p) {
    const { B } = this, r = B.r[i], dx = B.x[i] - p.x, dy = B.y[i] - p.y, ex = Math.abs(dx) - p.hw, ey = Math.abs(dy) - p.hh; if (ex >= r || ey >= r) return; let nx = 0, ny = 0, pen;
    if (ex > 0 && ey > 0) { const d = Math.hypot(ex, ey); if (d >= r) return; nx = Math.sign(dx) * ex / d; ny = Math.sign(dy) * ey / d; pen = r - d; }
    else if (ex + p.vx * Math.sign(dx) * .012 > ey + p.vy * Math.sign(dy) * .012) { nx = Math.sign(dx) || 1; pen = r - ex; } else { ny = Math.sign(dy) || 1; pen = r - ey; }
    this.empuja(i, p, B.x[i] + nx * pen, B.y[i] + ny * pen, nx, ny);
  }
  /* saca la bola de la placa, la hace rebotar y la duplica; nunca sale más lenta que la propia placa. (dx, dy): otra dirección para las gemelas */
  empuja(i, p, x, y, nx, ny, dx = -nx, dy = -ny, k = 1) { const { B } = this, v = p.vx * nx + p.vy * ny, ya = B.b[i] > .75; B.x[i] = x; B.y[i] = y; if (this.bounce(i, -nx, -ny) && !ya) this.S.hit(clamp(.5 - y / 1100), .4, x / 500); const w = B.vx[i] * nx + B.vy[i] * ny, m = v * 1.08 + 60; if (w < m) { B.vx[i] += nx * (m - w); B.vy[i] += ny * (m - w); } this.roza(i, dx, dy, k); }
  paredes(i) {
    const { B, hx, hy } = this, r = B.r[i]; if (B.x[i] > hx - r) { B.x[i] = hx - r; this.muro(i, 1, 0, 0); } else if (B.x[i] < r - hx) { B.x[i] = r - hx; this.muro(i, -1, 0, 1); }
    if (B.y[i] > hy - r) { B.y[i] = hy - r; this.muro(i, 0, 1, 2); } else if (B.y[i] < r - hy) { B.y[i] = r - hy; this.muro(i, 0, -1, 3); }
  }
  /* b: brillo del último golpe; si aún está fresco es que la bola anda atascada, y ni suena ni deja onda */
  muro(i, nx, ny, w) { const { B } = this, ya = B.b[i] > .75; if (!this.bounce(i, nx, ny) || ya) return; this.S.next(.55, B.x[i] / 500); if (B.n < 40) { this.wf[w] = Math.max(this.wf[w], .5); this.fx.wave(B.x[i] + nx * B.r[i], B.y[i] + ny * B.r[i], 4, 52, 5, this.L.ramp.cy(B.c[i]), .35); } }

  /* un paso: placas (cada modo las mueve en `mueve`), bolas y final */
  update(dt) {
    const { B, P, S } = this; B.save(); this.tick(dt); for (const p of P) { p.px = p.x; p.py = p.y; if (p.f > 0) p.f -= dt * 4; } for (let k = 0; k < 4; k++) if (this.wf[k] > 0) this.wf[k] -= dt * 4; const n = B.n; this.since += dt; this.heat = clamp(this.avance ? this.avance() : Math.log(n) / Math.log(this.N)); this.v = this.v0;
    if (!this.rfijo) { this.rb += (lerp(this.r0, this.r1, this.heat) - this.rb) * Math.min(1, dt * 3); for (let i = 0; i < B.n; i++) B.r[i] = this.rb; }
    if (this.mode === 2) { B.move(dt, 900); return; }
    const H = n > 90 ? 3 : 4, h = dt / H; if (!this.mode) this.mueve(dt); else { const u = this.t - this.q; this.sh = Math.max(this.sh, 16 * u); if (u > 1.15) return this.revienta(); }
    for (const p of P) { p.vx = (p.x - p.px) / dt; p.vy = (p.y - p.py) / dt; }
    for (let s = 1; s <= H; s++) { const u = s / H; for (const p of P) { p.sx = p.x; p.sy = p.y; p.x = lerp(p.px, p.x, u); p.y = lerp(p.py, p.y, u); } B.move(h, this.g); if (B.n > 1) B.collide(1, .9); if (B.n > 120) B.collide(1, .9); for (let i = B.n - 1; i >= 0; i--) { for (const p of P) this.toca(i, p); this.paredes(i); } for (const p of P) { p.x = p.sx; p.y = p.sy; } }
    if (this.nue) this.suena(); if (!this.mode && (this.lleno ? this.lleno() : n >= this.N || this.t > this.T + (n > this.N * .9 ? 18 : 34))) { this.mode = 1; this.q = this.t; S.fx('riser', .8); }
  }
  revienta() {
    const { R, B, hx, hy, fx } = this; this.mode = 2; this.bang(2.3); for (let j = 0; j < 90; j++) { const s = R.i(0, 3), u = R.r(-1, 1), x = s < 2 ? (s ? -hx : hx) : u * hx, y = s < 2 ? u * hy : (s === 2 ? hy : -hy); fx.shard(x, y, x * R.r(.4, 1.7), y * R.r(.4, 1.7) - 120, R.r(16, 32), R.r(8, 13), this.L.ramp.cy(this.h0 + j / 90), R.r(.8, 1.5), 900); }
    for (const p of this.P) for (let j = 0; j < 16; j++) fx.shard(p.x + R.r(-1, 1) * (p.hw || p.R * .7), p.y + R.r(-1, 1) * (p.hh || p.R * .7), R.r(-700, 700), R.r(-900, 300), R.r(20, 44), R.r(14, 26), this.colP(), R.r(.8, 1.5), 1100);
    for (let i = 0; i < B.n; i++) { const d = Math.hypot(B.x[i], B.y[i]) || 1, v = R.r(900, 1900); B.vx[i] = B.x[i] / d * v; B.vy[i] = B.y[i] / d * v; } fx.burst(0, 0, 80, 1700, 11, () => this.L.ramp.cy(R.n()), 1.6, 900, 1.2);
  }

  /* --- movimientos --- */
  /* bola a la que apunta una placa: la más cercana por delante; así nunca pasa mucho rato sin pillar ninguna */
  presa(p, nx, ny) { const { B } = this; let b = -1, m = 1e9; for (let i = 0; i < B.n; i++) { const a = (B.x[i] - p.x) * nx + (B.y[i] - p.y) * ny, l = nx ? Math.abs(B.y[i] - p.y) : Math.abs(B.x[i] - p.x); if (a < (nx ? p.hw : p.hh)) continue; const c = l + a * .35; if (c < m) { m = c; b = i; } } return b; }
  sigue(v, a, m) { const d = a - v; return v + clamp(d, -m, m); }
  /* final del recorrido; pared: si ha llegado a tocarla */
  tope(p, nx, ny, k = 1, pared = true) { p.f = 1; if (pared) { this.wf[nx > 0 ? 0 : nx < 0 ? 1 : ny > 0 ? 2 : 3] = 1; this.shake(4 * k); } this.S.fx('thud', .6 * k, p.x / 500); }

  /* --- dibujo --- */
  colP() { return this.L.light ? mixL(this.L.ink, this.L.ramp.cy(this.pc), .12) : mixL(this.L.ink, this.L.ramp.cy(this.pc), .22); }
  marco(g, e, z = 1) {
    const { L, hx, hy, wf } = this, X = hx * e + 9, Y = hy * e + 9; g.box(0, 0, 2 * X, 2 * Y, 0, 26, L.pane, L.paneA * .6 * z); const l = [[X, -Y, X, Y], [-X, -Y, -X, Y], [-X, Y, X, Y], [-X, -Y, X, -Y]]; l.forEach(([a, b, c, d], i) => { const f = Math.max(0, wf[i]), q = L.ramp.cy(this.h0 + i * .25), q2 = L.ramp.cy(this.h0 + i * .25 + .25); if (!L.light) g.seg(a, b, c, d, 50, q, (.1 + f * .16) * L.glow * z, L.dark ? .8 : .3); g.line(a, b, c, d, 14 + f * 7, mixL(q, [1, 1, 1], f * .5), z, 0, mixL(q2, [1, 1, 1], f * .5)); g.disc(a, b, 7 + f * 3, q, z); g.disc(c, d, 7 + f * 3, q2, z); });
  }
  /* placa de metal con franjas en diagonal y los cantos encendidos */
  metal(g, p, al = 1) {
    const { L } = this, A = g.a, x = lerp(p.px, p.x, A), y = lerp(p.py, p.y, A), f = Math.max(0, p.f), c = this.colP(), d = L.light ? mixL(c, [1, 1, 1], .25) : mixL(c, L.bg1, .3), hot = mixL(L.ramp.cy(this.pc), [1, 1, 1], f * .6), w = p.hw * 2, h = p.hh * 2, v = h >= w, a = v ? p.hh : p.hw, b = v ? p.hw : p.hh; g.shadow(x, y, Math.max(p.hw, p.hh) * .8, .15); if (!L.light) g.box(x, y, w + 46, h + 46, 0, 34, hot, (.09 + f * .2) * L.glow * al, L.dark ? .8 : .3); g.box(x, y, w, h, 0, Math.min(16, b * .5), c, al); g.box(x, y, w - 14, h - 14, 0, 9, d, al);
    const n = Math.max(1, Math.floor(a * 2 / 74)), s = Math.max(3, Math.min(b - 16, 60)); for (let i = 0; i < n; i++) { const o = (i - (n - 1) / 2) * 74; if (v) g.line(x - s, y + o + s * .7, x + s, y + o - s * .7, Math.min(20, b * .45), hot, .85 * al); else g.line(x + o + s * .7, y - s, x + o - s * .7, y + s, Math.min(20, b * .45), hot, .85 * al); }
  }
  /* carril o vástago */
  barra(g, x0, y0, x1, y1, w = 22) { const { L } = this, c = mixL(this.colP(), L.bg0, L.light ? .55 : .62); g.line(x0, y0, x1, y1, w, c, 1); g.line(x0, y0, x1, y1, w * .3, mixL(c, [1, 1, 1], .25), .8); }
  dibuja() { }                                                                     // carriles, por debajo de todo
  render(g) {
    this.start(g); if (this.mode < 2) { this.marco(g, this.in(.45)); this.dibuja(g); this.balls(g, .13, .3); const j = this.mode ? (this.t - this.q) * 9 : 0; for (const p of this.P) { const x = p.x, y = p.y; if (j) { p.x += Math.sin(this.t * 90 + y) * j; p.y += Math.cos(this.t * 77 + x) * j; } this.pinta(g, p); p.x = x; p.y = y; } } else this.balls(g, .13, .3); this.fx.draw(g);
  }
  pinta(g, p) { this.metal(g, p); }
}

/* una placa que cruza la caja de lado a lado en `dur` segundos, siempre igual de rápido */
class PrensaLado extends Prensa {
  monta(o) { const { R } = this; this.caja(o); this.hw = o.hw || 40; this.alto = this.o('alto', () => o.alto || .62); this.V = 2 * (this.hx - this.hw) / o.dur * this.vel; this.d = R.sign(); this.placa(-this.d * (this.hx - this.hw - 4), 0, this.hw, this.hy * this.alto); this.suelta(this.d * R.r(60, 260), R.r(-260, 60), R.r(TAU), this.h0); }
  mueve(dt) {
    const p = this.P[0], d = this.d, i = this.presa(p, d, 0), m = this.hy - p.hh, few = this.B.n < 9 || this.since > 2; p.y = this.sigue(p.y, clamp(i >= 0 && few ? this.B.y[i] : Math.sin(this.t * 1.3) * m, -m, m), dt * (few ? 560 : 240) * this.vel); if (this.avanza(p, d, 0, this.V * dt, this.fz)) this.d = -d;
  }
  dibuja(g) { const p = this.P[0], y = lerp(p.py, p.y, g.a); for (const s of [-.55, .55]) this.barra(g, -this.hx, y + p.hh * s, this.hx, y + p.hh * s, 14); }
}

/* ===== Prensa: la normal ===== */
SCENES.press = class extends PrensaLado { init() { this.monta({ dur: 1.25 }); } };

/* ===== Prensa gigante: enorme y lenta ===== */
SCENES.pressbig = class extends PrensaLado { init() { this.monta({ dur: 2.5, hw: 92, alto: .86, kids: 3, r: 46, v: 560, g: 350, T: 32, llena: .6 }); this.fz = 1.5; } };

/* ===== Prensa turbo: pequeña y rapidísima ===== */
SCENES.pressfast = class extends PrensaLado { init() { this.monta({ dur: .6, hw: 30, alto: .24, v: 900, T: 27, r: 30 }); this.fz = .6; } };

/* ===== Bloque: un cuadrado que cruza la caja en diagonal y rebota en las cuatro paredes ===== */
SCENES.pressrush = class extends Prensa {
  init() { const { R } = this; this.caja({ llena: .64 }); const l = 280 * this.o('alto', () => .5); this.placa(R.r(-150, 150), R.r(-150, 150), l, l); this.dx = R.sign(); this.dy = R.sign(); this.an = R.r(.55, 1); this.suelta(-this.dx * 380, -this.dy * 380, R.r(TAU), this.h0); }
  /* con pocas bolas va corrigiendo el ángulo hacia la más cercana que tenga por delante; el paso no cambia */
  apunta(p, dt) { const { B } = this; let m = 1e9, q = this.an; for (let i = 0; i < B.n; i++) { const x = (B.x[i] - p.x) * this.dx, y = (B.y[i] - p.y) * this.dy, l = Math.hypot(x, y); if (x > -p.hw && y > -p.hh && (x > 0 || y > 0) && l < m) { m = l; q = Math.atan2(Math.max(0, y), Math.max(0, x)); } } this.an += clamp(clamp(q, .12, 1.45) - this.an, -dt * 5, dt * 5); }
  mueve(dt) {
    const p = this.P[0], V = 1000 * this.vel * dt; if (this.B.n < 14 || this.since > 1.5) this.apunta(p, dt); const a = this.avanza(p, this.dx, 0, Math.cos(this.an) * V, .8), b = this.avanza(p, 0, this.dy, Math.sin(this.an) * V, .8); if (a) this.dx *= -1; if (b) this.dy *= -1; if (!a && !b) return;
    /* mismo paso, otro ángulo: apunta a una bola que quede en su dirección */
    const { B, R } = this, l = []; for (let i = 0; i < B.n; i++) { const x = (B.x[i] - p.x) * this.dx, y = (B.y[i] - p.y) * this.dy; if (x > 0 && y > 0) l.push(Math.atan2(y, x)); } this.an = clamp(l.length ? R.pick(l) : R.r(.4, 1.17), .4, 1.17);
  }
};

/* ===== Parte: una bola enorme que se va partiendo en trozos cada vez más pequeños ===== */
SCENES.presssplit = class extends PrensaLado {
  init() { this.monta({ dur: 1.25, alto: .72, r: 150, v: 620, g: 420, T: 31 }); this.rfijo = true; this.rm = this.o('rm', () => 21) * this.tb; this.N = Math.min(1200, Math.round(.7 * 4 * this.hx * this.hy / PI / this.rm ** 2)); }
  /* los trozos crecen un poco al separarse: así, cuando todos miden rm, la caja está llena */
  mengua(n) { return Math.pow(this.rm / this.br, Math.log(n) / Math.log(this.N)); }
  hijo(i, n) { return Math.max(this.rm * .8, this.B.r[i] * this.mengua(n)); }
};

/* ===== Pinza: dos placas que se juntan cada vez en un sitio distinto ===== */
SCENES.presspinch = class extends Prensa {
  init() { const { R } = this; this.caja(); this.alto = this.o('alto', () => .55); const X = this.X = this.hx - 42; for (const s of [-1, 1]) this.placa(s * X, 0, 38, this.hy * this.alto, { s }); this.cie = true; this.u = 0; this.m = R.r(-180, 180); this.suelta(R.r(-150, 150), R.r(-250, 0), R.r(TAU), this.h0); }
  mueve(dt) {
    const { P, R, B, X } = this, m = this.hy - P[0].hh; this.u += dt * this.vel / 1.05 * (this.cie ? 1 : -1); let ay = Math.sin(this.t * 1.1) * m; if (B.n && (B.n < 9 || this.since > 2.5)) { let b = 0; for (let i = 1; i < B.n; i++) if (Math.abs(B.x[i] - this.m) < Math.abs(B.x[b] - this.m)) b = i; ay = B.y[b]; }
    for (const p of P) { p.x = lerp(p.s * X, this.m + p.s * 40, clamp(this.u)); p.y = this.sigue(p.y, clamp(ay, -m, m), dt * 480 * this.vel); } const g = Math.max(0, P[1].x - P[0].x - 76);
    if (this.cie && (this.u >= 1 || g <= this.cabe(P[0], 1, 0, g) + 6)) { this.cie = false; P[0].f = P[1].f = 1; this.pilla(P[0], 1, 0, g); this.S.fx('thud', .6); } else if (!this.cie && this.u <= 0) { this.cie = true; this.u = 0; this.tope(P[0], -1, 0, .5); this.tope(P[1], 1, 0, .5); this.m = R.r(-240, 240); }
  }
  dibuja(g) { for (const p of this.P) { const x = lerp(p.px, p.x, g.a), y = lerp(p.py, p.y, g.a); for (const s of [-.5, .5]) this.barra(g, p.s * this.hx, y + p.hh * s, x, y + p.hh * s, 24); } }
};

/* ===== Martillo: corre por un carril, apunta y baja ===== */
SCENES.presshammer = class extends Prensa {
  init() { const { R } = this; this.caja({ g: 900, v: 820 }); this.an = this.o('ancho', () => 150); this.y0 = -this.hy + 52; this.placa(0, this.y0, this.an, 46); this.fase = 0; this.u = 0; this.d = R.sign(); this.lim = this.hx - this.an - 4; this.suelta(R.r(-300, 300), R.r(-100, 100), R.r(TAU), this.h0); }
  mueve(dt) {
    const p = this.P[0], { B } = this, V = 2100 * this.vel * dt;
    if (this.fase === 0) { this.u += dt * this.vel / .42; if (B.n < 12 || this.since > 2) { let b = -1, m = 1e9; for (let i = 0; i < B.n; i++) { const c = Math.abs(B.x[i] - p.x) - B.y[i] * .5; if (c < m) { m = c; b = i; } } if (b >= 0) p.x = this.sigue(p.x, clamp(B.x[b] + B.vx[b] * .2, -this.lim, this.lim), dt * 1100 * this.vel); } else { p.x += this.d * dt * 1100 * this.vel; if (Math.abs(p.x) > this.lim) { p.x = clamp(p.x, -this.lim, this.lim); this.d *= -1; } } if (this.u >= 1) this.fase = 1; }
    else if (this.fase === 1) { if (this.avanza(p, 0, 1, V, 1.4)) this.fase = 2; }
    else { p.y -= V; if (p.y <= this.y0) { p.y = this.y0; this.fase = 0; this.u = 0; } }
  }
  dibuja(g) { const p = this.P[0], x = lerp(p.px, p.x, g.a), y = lerp(p.py, p.y, g.a); this.barra(g, -this.hx + 10, -this.hy + 4, this.hx - 10, -this.hy + 4, 20); this.barra(g, x, -this.hy, x, y, 54); }
};

/* ===== Disco: una bola maciza que rueda de un lado a otro del aro y duplica lo que pilla contra él ===== */
SCENES.pressdisc = class extends Prensa {
  init() { const { R } = this; this.caja({ T: 27, v: 680, g: 300, kids: 2, area: PI * 490 * 490, llena: .6 }); this.Rw = 500; this.rd = this.o('rd', () => R.r(165, 195)); this.a = R.r(-.5, .5); this.rim = new Rim(this.Rw); const X = this.Rw - this.rd - 14; this.D = { x: -X, y: 0, px: -X, py: 0, vx: 0, vy: 0, R: this.rd, hw: 0, hh: 0, f: 0, g: 0 }; this.P.push(this.D); this.apunta(); this.suelta(R.r(100, 300), R.r(-150, 150), R.r(TAU), this.h0); }
  apunta() { const p = this.D, { B, R } = this, X = this.Rw - this.rd; let a = this.a + PI + R.r(-.75, .75); if (B.n && B.n < 12) { const i = R.i(0, B.n - 1); a = Math.atan2(B.y[i], B.x[i]); if (Math.hypot(Math.cos(a) * X - p.x, Math.sin(a) * X - p.y) < X * 1.3) a = this.a + PI + R.r(-.4, .4); } this.a = this.a0 = a; }
  /* mientras cruza, corrige hacia la bola que tiene más a mano */
  busca(dt) { const { B } = this; if (B.n > 40 && this.since < 1.5) return; let b = 0, m = 1e9; for (let i = 0; i < B.n; i++) { const a = Math.atan2(B.y[i], B.x[i]), c = Math.abs(angDiff(a, this.a)); if (Math.abs(angDiff(a, this.a0)) < 1.1 && c < m) { m = c; b = a; } } if (m < 9) this.a += clamp(angDiff(b, this.a), -1, 1) * Math.min(1, dt * 14); }
  mueve(dt) {
    const p = this.D, { B } = this, V = 940 * this.vel * dt; this.rim.step(dt); this.busca(dt); const cx = Math.cos(this.a), cy = Math.sin(this.a); let hay = false; for (let i = 0; i < B.n && !hay; i++) hay = Math.hypot(B.x[i], B.y[i]) > this.Rw - this.rd && (B.x[i] * cx + B.y[i] * cy) > .86 * Math.hypot(B.x[i], B.y[i]);
    const X = this.Rw - this.rd - (hay ? 2 * this.rb + 14 : 12), tx = cx * X - p.x, ty = cy * X - p.y, d = Math.hypot(tx, ty) || 1, fin = d <= V || p.x * cx + p.y * cy >= X, m = Math.min(V, d); if (!fin || d <= V) { p.x += tx / d * m; p.y += ty / d * m; } p.g += m / p.R * (tx > 0 ? 1 : -1); if (!fin) return;
    const s = 40; for (let i = B.n - 1; i >= 0; i--) { const x = B.x[i] - p.x, y = B.y[i] - p.y, l = Math.hypot(x, y) || 1; if ((x * cx + y * cy) / l > .2 && this.land(p.x, p.y, Math.atan2(y, x), this.Rw)[2] - p.R - 2 * B.r[i] < s) { const q = Math.hypot(B.x[i], B.y[i]) || 1; this.dobla(i, B.x[i] / q, B.y[i] / q); } }
    p.f = 1; this.rim.hit(this.a, 420); this.S.fx('thud', .6, p.x / 500); this.apunta();
  }
  toca(i, p) { const { B } = this, r = B.r[i], dx = B.x[i] - p.x, dy = B.y[i] - p.y, d = Math.hypot(dx, dy) || 1, l = r + p.R; if (d < l) this.empuja(i, p, p.x + dx / d * l, p.y + dy / d * l, dx / d, dy / d); }
  paredes(i) { const { B } = this, d = Math.hypot(B.x[i], B.y[i]) || 1, r = B.r[i]; if (d + r < this.Rw - 7) return; const nx = B.x[i] / d, ny = B.y[i] / d, l = this.Rw - 8 - r, ya = B.b[i] > .75; B.x[i] = nx * l; B.y[i] = ny * l; if (this.bounce(i, nx, ny) && !ya) { this.S.next(.55, nx * .7); this.rim.hit(Math.atan2(ny, nx), 130); if (B.n < 40) this.fx.wave(nx * this.Rw, ny * this.Rw, 4, 52, 5, this.L.ramp.cy(B.c[i]), .35); } }
  suelta(x, y, a, c, r = this.rb) { const d = Math.hypot(x, y) || 1, k = Math.min(1, (this.Rw - r - 9) / d), i = this.ball(x * k, y * k, a, c); if (i >= 0) this.B.r[i] = r; return i; }
  marco(g, e) { const { L } = this; g.disc(0, 0, this.Rw * e, L.pane, L.paneA * .6); this.ring(g, this.Rw * e, 0, TAU, 14, true, 1, 0); }
  pinta(g, p) { disco(this, g, lerp(p.px, p.x, g.a), lerp(p.py, p.y, g.a), p.R, p.g, Math.max(0, p.f)); }
};
/* disco de metal con radios, para que se vea girar */
function disco(s, g, x, y, r, a, f) { const { L } = s, c = s.colP(), hot = mixL(L.ramp.cy(s.pc), [1, 1, 1], f * .6), d = L.light ? mixL(c, [1, 1, 1], .25) : mixL(c, L.bg0, .72); g.shadow(x, y, r, .3); g.glow(x, y, r * 1.45, hot, .1 + f * .3); g.disc(x, y, r, c); g.disc(x, y, r - 9, d); for (let i = 0; i < 6; i++) { const q = a + i * TAU / 6; g.line(x + Math.cos(q) * r * .34, y + Math.sin(q) * r * .34, x + Math.cos(q) * r * .74, y + Math.sin(q) * r * .74, r * .13, hot, .85); } g.disc(x, y, r * .2, hot); }

/* ===== Pistones: salen por turnos de las dos paredes, a distintas alturas ===== */
SCENES.presspiston = class extends Prensa {
  init() { const { R } = this; this.caja({ T: 29, r: 28, v: 800 }); const n = this.n = this.o('n', () => R.pick([4, 5, 5])), al = 2 * this.hy / n, L = this.hx - 10; for (let i = 0; i < n; i++) { const s = i % 2 ? 1 : -1; this.placa(s * (this.hx + L - 26), -this.hy + al * (i + .5), L, al / 2 - 25, { s, L, e: 0, x0: s * (this.hx + L - 26) }); } this.prox = .5; this.suelta(R.r(-200, 200), R.r(-200, 200), R.r(TAU), this.h0); }
  hueco(p, nx) { return nx === -p.s ? Math.max(0, nx > 0 ? this.hx - p.x - p.hw : p.x - p.hw + this.hx) : 1e9; }
  mueve(dt) {
    const { P, B, R } = this, V = 1500 * this.vel * dt; this.prox -= dt * this.vel; if (this.prox <= 0) { this.prox = .44; const l = P.filter((p, i) => !p.e && !(P[i - 1] && P[i - 1].e) && !(P[i + 1] && P[i + 1].e)); if (l.length) { let q = R.pick(l); if (B.n < 10 || this.since > 1.5) { let m = 1e9; for (const p of l) for (let i = 0; i < B.n; i++) { const c = Math.abs(B.y[i] + B.vy[i] * .25 - p.y); if (c < m) { m = c; q = p; } } } q.e = 1; } }
    for (const p of P) if (p.e === 1) { if (this.avanza(p, -p.s, 0, V, .8)) p.e = 2; } else if (p.e === 2) { p.x += p.s * V; if (p.s * (p.x - p.x0) >= 0) { p.x = p.x0; p.e = 0; } }
  }
  /* sólo se dibuja lo que asoma: cabeza y vástago */
  pinta(g, p) { const x = lerp(p.px, p.x, g.a), c = x - p.s * p.L, q = { ...p, x: c + p.s * 30, px: c + p.s * 30, hw: 30 }, far = p.s * (this.hx + 4); if (Math.abs(c + p.s * 60 - far) > 4 && p.s * (far - c) > 60) { this.barra(g, c + p.s * 50, p.y, far, p.y, p.hh * 1.5); } if (p.s * (far - c) < 62) { const h = p.s * (far - c) / 2; q.x = q.px = c + p.s * h; q.hw = Math.max(6, h); } this.metal(g, q); }
};

/* ===== Rodillo: va y viene por el suelo; la bola que alcanza abajo sale convertida en dos ===== */
SCENES.pressroll = class extends Prensa {
  init() { const { R } = this; this.caja({ g: 1500, v: 1000, T: 24, llena: .6 }); this.rd = this.o('rd', () => 190); this.d = 1; const X = this.hx - this.rd - 4, Y = this.hy - this.rd - 5; this.P.push(this.D = { x: -X, y: Y, px: -X, py: Y, vx: 0, vy: 0, R: this.rd, hw: 0, hh: 0, f: 0, g: 0 }); this.suelta(R.r(0, 300), R.r(-200, 0), R.r(TAU), this.h0); }
  mueve(dt) {
    const p = this.D, { B, d } = this, V = 560 * this.vel * dt; let hay = false; for (let i = 0; i < B.n && !hay; i++) hay = (B.x[i] - p.x) * d > p.R * .5 && B.y[i] > p.y - p.R * .5; const l = this.hx - p.x * d - p.R - (hay ? 2 * this.rb + 6 : 4), m = Math.max(0, Math.min(V, l)); p.x += d * m; p.g += d * m / p.R; if (l <= V) { this.tope(p, d, 0, .7, !hay); this.d = -d; }
  }
  toca(i, p) {
    const { B } = this, r = B.r[i], dx = B.x[i] - p.x, dy = B.y[i] - p.y, D = Math.hypot(dx, dy) || 1, l = r + p.R; if (D >= l) return; const nx = dx / D, ny = dy / D, s = Math.sign(nx) || 1, X = p.x + nx * l, Y = p.y + ny * l;
    if (p.vx * nx > 0 && ny > .05) this.empuja(i, p, X, Y, nx, ny, Math.abs(B.x[i]) > this.hx - r - 60 ? s * .45 : -s * .4, 1, 1.1); else this.empuja(i, p, X, Y, nx, ny);      // las de abajo salen hacia arriba
  }
  pinta(g, p) { disco(this, g, lerp(p.px, p.x, g.a), lerp(p.py, p.y, g.a), p.R, p.g, Math.max(0, p.f)); }
};

/* ===== Vaivén: varias prensas apiladas que van en sentidos contrarios ===== */
SCENES.pressduo = class extends Prensa {
  init() { const { R } = this; this.caja({ r: 32 }); const n = this.n = this.o('n', () => R.pick([2, 3, 3])), al = 2 * this.hy / n; for (let i = 0; i < n; i++) { const d = i % 2 ? 1 : -1; this.placa(-d * (this.hx - 42 - i * 60), -this.hy + al * (i + .5), 38, al / 2 - 27, { d }); } this.suelta(0, R.r(-250, 100), R.r(TAU), this.h0); }
  mueve(dt) { for (const p of this.P) if (this.avanza(p, p.d, 0, 660 * this.vel * dt, .7)) p.d *= -1; }
  hueco(p, nx) { return nx ? Math.max(0, nx > 0 ? this.hx - p.x - p.hw : p.x - p.hw + this.hx) : 1e9; }
  dibuja(g) { for (const p of this.P) this.barra(g, -this.hx, p.y, this.hx, p.y, 16); }
};

/* ===== Teclas: una fila de martillos que bajan uno tras otro, como un piano ===== */
SCENES.presskeys = class extends Prensa {
  init() { const { R } = this; this.caja({ g: 1000, v: 820, r: 28 }); const n = this.n = this.o('n', () => R.pick([4, 5, 5])), an = 2 * this.hx / n; this.y0 = -this.hy + 44; for (let i = 0; i < n; i++) { const b = i === 0 ? 1 : i === n - 1 ? -1 : 0; this.placa(-this.hx + an * (i + .5) - b * 10, this.y0, an / 2 - 26 + Math.abs(b) * 10, 40, { e: 0 }); } this.k = 0; this.d = 1; this.prox = .5; this.suelta(R.r(-200, 200), R.r(0, 200), R.r(TAU), this.h0); }
  hueco(p, nx, ny) { return ny > 0 ? Math.max(0, this.hy - p.y - p.hh) : 1e9; }
  mueve(dt) {
    const { P, B } = this, V = 1800 * this.vel * dt; this.prox -= dt * this.vel; if (this.prox <= 0) { this.prox = .44; if (this.k + this.d < 0 || this.k + this.d >= this.n) this.d *= -1; this.k += this.d; let p = P[this.k]; if (this.since > 1.6 && B.n) { let m = 1e9; for (const q of P) if (!q.e) for (let i = 0; i < B.n; i++) { const c = Math.abs(B.x[i] + B.vx[i] * .22 - q.x) - B.y[i] * .1; if (c < m) { m = c; p = q; } } } if (!p.e) p.e = 1; }
    for (const p of P) if (p.e === 1) { if (this.avanza(p, 0, 1, V, .9)) p.e = 2; } else if (p.e === 2) { p.y -= V; if (p.y <= this.y0) { p.y = this.y0; p.e = 0; } }
  }
  /* la columna llega hasta el techo: por encima de la cabeza no cabe ninguna bola, sólo se aparta a un lado */
  toca(i, p) { const { B } = this, r = B.r[i], dx = B.x[i] - p.x; if (B.y[i] > p.y + p.hh * .4) return super.toca(i, p); if (Math.abs(dx) >= p.hw + r) return; let s = Math.sign(dx) || 1; if (Math.abs(p.x + s * (p.hw + r)) > this.hx - r) s = -s; B.x[i] = p.x + s * (p.hw + r); this.bounce(i, -s, 0); this.roza(i, -s, 0); }
  dibuja(g) { for (const p of this.P) this.barra(g, p.x, -this.hy, p.x, lerp(p.py, p.y, g.a), p.hw * 1.5); }
};
