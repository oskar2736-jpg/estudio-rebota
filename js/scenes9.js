/* scenes9.js: prensas. Algo pesado va de lado a lado (o cae) siempre a la misma velocidad. Cuando deja una bola sin sitio
   contra la pared, la aplasta: la bola se duplica en el acto y la prensa da la vuelta. Un simple roce sólo la empuja.
   Los golpes no llevan ningún efecto (ni ondas, chispas, brillos, temblor ni latido): sólo se ve cómo se multiplican. */
'use strict';

/* hueco total que puede quedarle a una bola entre lo que la empuja y lo que la frena para darla por aplastada */
const HOLGURA = 13;

class Prensa extends Arena {
  /* caja de 2·hx por 2·hy. N: bolas hasta reventar; kids: en cuántas se convierte cada bola pillada; r0 y r1: tamaño al empezar y al acabar.
     r1 sale de N y de llena (parte de la caja que ocupan las bolas), para que al final casi no quepa ninguna más */
  caja(o = {}) { this.bt = this.S.pulso ? this.S.pulso() : 0;
    const { R } = this; this.setup({ r: o.r || 34, v: o.v || 760, max: 1300, spread: .3 }); this.hx = 492; this.hy = 505; const nb = R.i(400, 500), fijo = this.O.N; this.N = fijo ?? Math.min(1200, Math.round(nb / this.tb ** 2)); this.kids = this.o('kids', () => o.kids || 2); this.vel = this.o('vel', () => 1); this.r0 = this.br; this.r1 = Math.min(this.r0, Math.sqrt((o.llena || .7) * (o.area || 4 * this.hx * this.hy) / PI / (fijo ?? nb)) * this.tb); this.rb = this.r0; this.P = []; this.golpes = 0; this.nue = 0; this.since = 0; this.hs = R.sign() * R.r(.035, .07); this.T = (o.T || 30) * 1.35; this.wf = new Float32Array(4); this.pc = this.h0 + .5; this.area = o.area || 4 * this.hx * this.hy; this.ocupa = 0; this.fx.off = true;
  }
  shake(k) { if (this.mode) super.shake(k); }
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
  /* --- a compás: sólo si suena una canción de gimnasio (bt: lo que dura un pulso). El golpe que a su aire tardaría T segundos se
     deja caer en el pulso más cercano (m = .5: también en los medios), y la pieza va un pelín más viva o más tranquila para llegar justo */
  cae(T, m) { const { t, bt } = this, g = bt * (m || (T < .8 * bt ? .5 : 1)); let D = Math.round((t + T) / g) * g - t; while (D < .66 * T) D += g; return t + D; }
  /* sale ahora, en un pulso o en un medio: llega pulsos enteros después, y así golpea en el mismo sitio del compás en que salió */
  lanza(o, T) { const { t, bt } = this; if (bt) o.tg = Math.round(2 * t / bt) * bt / 2 + Math.max(1, Math.round(T / bt)) * bt; }
  /* cuánto avanza en este paso la pieza o, a la que le queda l para golpear y que va a V */
  compas(o, l, V, dt, m) { if (!this.bt) return V * dt; o.vq ??= V; o.tg ??= this.cae(l / V, m); const q = clamp(l / Math.max(dt, o.tg - this.t), V * .5, V * 1.7); o.vq += (q - o.vq) * Math.min(1, dt * 16); return o.vq * dt; }
  /* lo mismo con algo que golpea cada vez que u pasa por un entero, cada T segundos */
  gira(o, u, T, dt, m) { const k = Math.floor(u + 1e-9) + 1, v = u + this.compas(o, k - u, 1 / T, dt, m); if (v >= k) o.tg = null; return v; }
  libre(p, nx, ny) { const g = this.hueco(p, nx, ny, p.x, p.y); return Math.max(0, g - this.cabe(p, nx, ny, g)); }
  /* adelanta la placa d; si se queda sin sitio, duplica lo que tenga delante y devuelve true para que dé la vuelta */
  avanza(p, nx, ny, d, k = 1) {
    const g = this.hueco(p, nx, ny, p.x, p.y), l = g - this.cabe(p, nx, ny, g), m = Math.max(0, Math.min(d, l)); p.x += nx * m; p.y += ny * m; if (l > d) return false; this.pilla(p, nx, ny, g - m); this.tope(p, nx, ny, g - m < 8 ? k : k * .5); return true;
  }
  pilla(p, nx, ny, g) { const { B } = this; for (let i = B.n - 1; i >= 0; i--) if (2 * B.r[i] + HOLGURA >= g && this.delante(i, p, nx, ny, g)) this.dobla(i, nx, ny); }
  hijo() { return this.rb; }
  cuantas() { return this.kids; }
  /* lo que le falta a la bola i para tocar una pared que la frene si la empujan hacia (nx, ny) */
  apared(i, nx, ny) { const { B, hx, hy } = this, r = B.r[i]; return Math.min(nx > .5 ? hx - r - B.x[i] : nx < -.5 ? hx - r + B.x[i] : 1e9, ny > .5 ? hy - r - B.y[i] : ny < -.5 ? hy - r + B.y[i] : 1e9); }
  /* lo mismo con otra placa u otro objeto q */
  aobjeto(i, q, nx, ny) {
    const { B } = this, x = B.x[i], y = B.y[i]; let X = q.x, Y = q.y, R = q.R || 0; if (R && q.L) { const c = Math.cos(q.g), s = Math.sin(q.g), u = clamp((x - X) * c + (y - Y) * s, q.a0, q.L); X += c * u; Y += s * u; } else if (!R) { X = clamp(x, q.x - q.hw, q.x + q.hw); Y = clamp(y, q.y - q.hh, q.y + q.hh); }
    const dx = X - x, dy = Y - y, d = Math.hypot(dx, dy); return d && (dx * nx + dy * ny) / d > .5 ? Math.max(0, d - R - B.r[i]) : 1e9;
  }
  /* ¿está aplastada? p la empuja hacia (nx, ny) y no tiene salida: hay pared u otra placa justo detrás, o una fila de bolas apretadas que llega hasta ella */
  aplastada(i, p, nx, ny, h = HOLGURA, k = 0) {
    if (this.apared(i, nx, ny) <= h) return true; for (const q of this.P) if (q !== p && this.aobjeto(i, q, nx, ny) <= h) return true; const { B } = this; if (k > 14 || B.n < 2 || !B.cols) return false;
    const { cols, rows, cell, head: H, nx: N } = B, x = B.x[i], y = B.y[i], c = Math.floor((x - B.ox) / cell), f = Math.floor((y - B.oy) / cell); let b = -1, m = 1e9, s = 0;
    for (let v = Math.max(0, f - 1); v <= Math.min(rows - 1, f + 1); v++) for (let u = Math.max(0, c - 1); u <= Math.min(cols - 1, c + 1); u++) for (let j = H[v * cols + u]; j >= 0; j = N[j]) { if (j === i || j >= B.n) continue; const dx = B.x[j] - x, dy = B.y[j] - y, d = Math.hypot(dx, dy) || 1, a = (dx * nx + dy * ny) / d, g = Math.max(0, d - B.r[i] - B.r[j]); if (a < .6 || g > h) continue; const z = g + (1 - a) * 30; if (z < m) { m = z; b = j; s = g; } }
    return b >= 0 && this.aplastada(b, p, nx, ny, h - s, k + 1);
  }
  /* la bola i está aplastada: se duplica una vez por apretón. (nx, ny): hacia la pared */
  roza(i, nx, ny, k) { const { B, t } = this, ya = B.kt[i] > 0 && t - B.kt[i] < .1; B.kt[i] = t; if (!ya) this.dobla(i, nx, ny, k); }
  /* la bola i se convierte en varias al momento, todas dentro de la caja, y ahí se quedan; (nx, ny) mira hacia la pared contra la que estaba */
  dobla(i, nx, ny, k = 1) {
    const { R, B, t } = this; if (this.mode || (B.a[i] > 0 && t - B.a[i] < this.gracia)) return;      // recién nacida: es el mismo golpe
    const n = Math.max(2, Math.round(this.cuantas(i))), r = this.hijo(i, n), x = B.x[i], y = B.y[i], c = B.c[i], l = Math.hypot(nx, ny) || 1, v = this.v * k; this.nue++; this.dup = (this.dup || 0) + 1; this.sx = (this.sx || 0) + x;
    for (let j = 0; j < n; j++) {
      const f = (j + .5) / n * 2 - 1, a = Math.atan2(-ny, -nx) + f * 1.9 + R.r(-.15, .15), d = f * r * Math.min(n, 5), X = x + ny / l * d, Y = y - nx / l * d; let q = i;
      if (j) { q = this.suelta(X, Y, a, c + this.hs * j * R.r(.7, 1.5), r); if (q < 0) break; } else { B.r[i] = r; B.x[i] = clamp(X, r - this.hx, this.hx - r); B.y[i] = clamp(Y, r - this.hy, this.hy - r); }
      B.a[q] = B.kt[q] = t; B.vx[q] = Math.cos(a) * v; B.vy[q] = Math.sin(a) * v; B.b[q] = 1;
    }
  }
  /* cuánto dura un golpe: con la caja despejada, un instante; con las bolas apretujadas, lo que tardan en soltarse unas de otras */
  get gracia() { return lerp(.1, .5, smooth(.2, .55, this.ocupa || 0)); }
  /* un solo sonido por golpe, pille las bolas que pille */
  suena() { if (this.t - (this.ts ?? -1) < .1) { this.nue = this.sx = 0; this.since = 0; return; } this.ts = this.t; const s = this.sx / this.nue / 500; this.nue = this.sx = 0; this.since = 0; this.golpes++; this.S.fx('pop', .7, s); this.S.step(this.golpes % 12 + 3, 1, s); }

  /* choca la bola i con la placa p */
  toca(i, p) {
    const { B } = this, r = B.r[i], dx = B.x[i] - p.x, dy = B.y[i] - p.y, ex = Math.abs(dx) - p.hw, ey = Math.abs(dy) - p.hh; if (ex >= r || ey >= r) return; let nx = 0, ny = 0, pen;
    if (ex > 0 && ey > 0) { const d = Math.hypot(ex, ey); if (d >= r) return; nx = Math.sign(dx) * ex / d; ny = Math.sign(dy) * ey / d; pen = r - d; }
    else if (ex + p.vx * Math.sign(dx) * .012 > ey + p.vy * Math.sign(dy) * .012) { nx = Math.sign(dx) || 1; pen = r - ex; } else { ny = Math.sign(dy) || 1; pen = r - ey; }
    this.empuja(i, p, B.x[i] + nx * pen, B.y[i] + ny * pen, nx, ny);
  }
  /* saca la bola de la placa y la hace rebotar; sólo si la aplasta, la duplica. Nunca sale más lenta que la propia placa. (dx, dy): otra dirección para las gemelas */
  empuja(i, p, x, y, nx, ny, dx = -nx, dy = -ny, k = 1) { const { B } = this, v = p.vx * nx + p.vy * ny, ya = B.b[i] > .75; B.x[i] = x; B.y[i] = y; if (this.bounce(i, -nx, -ny) && !ya) this.S.hit(clamp(.5 - y / 1100), .4, x / 500); const w = B.vx[i] * nx + B.vy[i] * ny, m = v * 1.08 + 60; if (w < m) { B.vx[i] += nx * (m - w); B.vy[i] += ny * (m - w); } if (v > 20 && this.aplastada(i, p.de || p, nx, ny)) this.roza(i, dx, dy, k); }
  paredes(i) {
    const { B, hx, hy } = this, r = B.r[i]; if (B.x[i] > hx - r) { B.x[i] = hx - r; this.muro(i, 1, 0); } else if (B.x[i] < r - hx) { B.x[i] = r - hx; this.muro(i, -1, 0); }
    if (B.y[i] > hy - r) { B.y[i] = hy - r; this.muro(i, 0, 1); } else if (B.y[i] < r - hy) { B.y[i] = r - hy; this.muro(i, 0, -1); }
  }
  /* b: lo reciente que es el último golpe; si aún está fresco es que la bola anda atascada, y no suena */
  muro(i, nx, ny) { const { B } = this, ya = B.b[i] > .75; if (!this.bounce(i, nx, ny) || ya) return; this.S.next(.55, B.x[i] / 500); }

  /* un paso: placas (cada modo las mueve en `mueve`), bolas y final */
  update(dt) {
    const { B, P, S } = this; B.save(); this.tick(dt); for (const p of P) { p.px = p.x; p.py = p.y; } const n = B.n; let s2 = 0; for (let i = 0; i < n; i++) s2 += B.r[i] ** 2; this.ocupa = PI * s2 / this.area; this.since += dt; this.heat = clamp(this.avance ? this.avance() : Math.log(n) / Math.log(this.N)); this.v = this.v0;
    if (!this.rfijo) { this.rb += (lerp(this.r0, this.r1, this.heat) - this.rb) * Math.min(1, dt * 3); for (let i = 0; i < B.n; i++) B.r[i] = this.rb; }
    if (this.mode === 2) { B.move(dt); return; }
    const H = n > 90 ? 3 : 4, h = dt / H; if (!this.mode) this.mueve(dt); else { const u = this.t - this.q; this.sh = Math.max(this.sh, 16 * u); if (u > this.dq) return this.revienta(); }
    for (const p of P) { p.vx = (p.x - p.px) / dt; p.vy = (p.y - p.py) / dt; }
    for (let s = 1; s <= H; s++) { const u = s / H; for (const p of P) { p.sx = p.x; p.sy = p.y; p.x = lerp(p.px, p.x, u); p.y = lerp(p.py, p.y, u); } B.move(h); if (B.n > 1) B.collide(1, .9); if (B.n > 120) B.collide(1, .9); for (let i = B.n - 1; i >= 0; i--) { for (const p of P) this.toca(i, p); this.paredes(i); } for (const p of P) { p.x = p.sx; p.y = p.sy; } }
    if (this.nue) this.suena(); for (const p of P) p.f = 0;      // los golpes no encienden nada
    if (!this.mode && this.lleno()) { this.mode = 1; this.q = this.t; this.dq = this.cuenta(); S.fx('riser', .8); }
  }
  /* no caben más bolas: revienta todo y se acaba la animación */
  lleno() { return this.B.n >= this.N || this.ocupa > .74 || this.t > this.T + 34; }
  cuenta() { return 1.15; }                                                       // segundos de temblor antes de reventar
  revienta() {
    const { R, B, hx, hy, fx } = this; this.mode = 2; this.fx.off = false; this.bang(2.3); for (let j = 0; j < 90; j++) { const s = R.i(0, 3), u = R.r(-1, 1), x = s < 2 ? (s ? -hx : hx) : u * hx, y = s < 2 ? u * hy : (s === 2 ? hy : -hy); fx.shard(x, y, x * R.r(.4, 1.7), y * R.r(.4, 1.7) - 120, R.r(16, 32), R.r(8, 13), this.L.ramp.cy(this.h0 + j / 90), R.r(.8, 1.5), 900); }
    for (const p of this.P) for (let j = 0; j < 16; j++) fx.shard(p.x + R.r(-1, 1) * (p.hw || p.R * .7), p.y + R.r(-1, 1) * (p.hh || p.R * .7), R.r(-700, 700), R.r(-900, 300), R.r(20, 44), R.r(14, 26), this.colP(), R.r(.8, 1.5), 1100);
    for (let i = 0; i < B.n; i++) { const d = Math.hypot(B.x[i], B.y[i]) || 1, v = R.r(900, 1900); B.vx[i] = B.x[i] / d * v; B.vy[i] = B.y[i] / d * v; } fx.burst(0, 0, 80, 1700, 11, () => this.L.ramp.cy(R.n()), 1.6, 900, 1.2);
  }

  /* --- movimientos --- */
  /* bola a la que apunta una placa: la más cercana por delante; así nunca pasa mucho rato sin pillar ninguna */
  presa(p, nx, ny) { const { B } = this; let b = -1, m = 1e9; for (let i = 0; i < B.n; i++) { const a = (B.x[i] - p.x) * nx + (B.y[i] - p.y) * ny, l = nx ? Math.abs(B.y[i] - p.y) : Math.abs(B.x[i] - p.x); if (a < (nx ? p.hw : p.hh)) continue; const c = l + a * .35; if (c < m) { m = c; b = i; } } return b; }
  sigue(v, a, m) { const d = a - v; return v + clamp(d, -m, m); }
  /* final del recorrido */
  tope(p, nx, ny, k = 1) { this.S.fx('thud', .6 * k, p.x / 500); }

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
    this.start(g); if (this.mode < 2) { this.marco(g, this.in(.45)); this.dibuja(g); this.balls(g, .13, .3, this.mode > 0); const j = this.mode ? (this.t - this.q) * 9 : 0; for (const p of this.P) { const x = p.x, y = p.y; if (j) { p.x += Math.sin(this.t * 90 + y) * j; p.y += Math.cos(this.t * 77 + x) * j; } this.pinta(g, p); p.x = x; p.y = y; } } else this.balls(g, .13, .3); this.fx.draw(g);
  }
  pinta(g, p) { this.metal(g, p); }
}

/* una placa que cruza la caja de lado a lado en `dur` segundos, siempre igual de rápido */
class PrensaLado extends Prensa {
  monta(o) { const { R } = this; this.caja(o); this.hw = o.hw || 40; this.alto = this.o('alto', () => o.alto || .62); this.V = 2 * (this.hx - this.hw) / o.dur * this.vel; this.d = R.sign(); this.placa(-this.d * (this.hx - this.hw - 4), 0, this.hw, this.hy * this.alto); this.suelta(this.d * R.r(60, 260), R.r(-260, 60), R.r(TAU), this.h0); }
  mueve(dt) {
    const p = this.P[0], d = this.d, i = this.presa(p, d, 0), m = this.hy - p.hh, few = this.B.n < 9 || this.since > 2; p.y = this.sigue(p.y, clamp(i >= 0 && few ? this.B.y[i] : Math.sin(this.t * 1.3) * m, -m, m), dt * (few ? 560 : 240) * this.vel); if (this.avanza(p, d, 0, this.compas(p, this.libre(p, d, 0), this.V, dt), this.fz)) { this.d = -d; p.tg = null; }
  }
  dibuja(g) { const p = this.P[0], y = lerp(p.py, p.y, g.a); for (const s of [-.55, .55]) this.barra(g, -this.hx, y + p.hh * s, this.hx, y + p.hh * s, 14); }
}

/* ===== Prensa: la normal ===== */
SCENES.press = class extends PrensaLado { init() { this.monta({ dur: 1 }); } };

/* ===== Prensa gigante: enorme y lenta ===== */
SCENES.pressbig = class extends PrensaLado { init() { this.monta({ dur: 2, hw: 92, alto: .86, kids: 3, r: 46, v: 560, T: 32, llena: .7 }); this.area *= .85; this.fz = 1.5; } };

/* ===== Prensa turbo: pequeña y rapidísima ===== */
SCENES.pressfast = class extends PrensaLado { init() { this.monta({ dur: .6, hw: 30, alto: .34, v: 900, T: 27, r: 30 }); this.fz = .6; } };

/* ===== Bloque: un cuadrado que cruza la caja en diagonal y rebota en las cuatro paredes ===== */
SCENES.pressrush = class extends Prensa {
  init() { const { R } = this; this.caja({ llena: .7 }); const l = 280 * this.o('alto', () => .5); this.placa(R.r(-150, 150), R.r(-150, 150), l, l); this.dx = R.sign(); this.dy = R.sign(); this.an = R.r(.55, 1); this.suelta(-this.dx * 380, -this.dy * 380, R.r(TAU), this.h0); }
  /* con pocas bolas va corrigiendo el ángulo hacia la más cercana que tenga por delante; el paso no cambia */
  apunta(p, dt) { const { B } = this; let m = 1e9, q = this.an; for (let i = 0; i < B.n; i++) { const x = (B.x[i] - p.x) * this.dx, y = (B.y[i] - p.y) * this.dy, l = Math.hypot(x, y); if (x > -p.hw && y > -p.hh && (x > 0 || y > 0) && l < m) { m = l; q = Math.atan2(Math.max(0, y), Math.max(0, x)); } } this.an += clamp(clamp(q, .12, 1.45) - this.an, -dt * 5, dt * 5); }
  mueve(dt) {
    const p = this.P[0]; if (this.B.n < 14 || this.since > 1.5) this.apunta(p, dt); const V = this.compas(p, this.bt ? Math.min(this.libre(p, this.dx, 0) / Math.cos(this.an), this.libre(p, 0, this.dy) / Math.sin(this.an)) : 0, 1350 * this.vel, dt), a = this.avanza(p, this.dx, 0, Math.cos(this.an) * V, .8), b = this.avanza(p, 0, this.dy, Math.sin(this.an) * V, .8); if (a) this.dx *= -1; if (b) this.dy *= -1; if (!a && !b) return; p.tg = null;
    /* mismo paso, otro ángulo: apunta a una bola que quede en su dirección */
    const { B, R } = this, l = []; for (let i = 0; i < B.n; i++) { const x = (B.x[i] - p.x) * this.dx, y = (B.y[i] - p.y) * this.dy; if (x > 0 && y > 0) l.push(Math.atan2(y, x)); } this.an = clamp(l.length ? R.pick(l) : R.r(.4, 1.17), .4, 1.17);
  }
};

/* ===== Parte: una bola enorme que se va partiendo en trozos cada vez más pequeños ===== */
SCENES.presssplit = class extends PrensaLado {
  init() { this.monta({ dur: 1.25, alto: .72, r: 150, v: 620, T: 31 }); this.rfijo = true; this.rm = this.o('rm', () => 21) * this.tb; this.N = Math.min(1200, Math.round(.7 * 4 * this.hx * this.hy / PI / this.rm ** 2)); }
  /* los trozos crecen un poco al separarse: así, cuando todos miden rm, la caja está llena */
  mengua(n) { return Math.pow(this.rm / this.br, Math.log(n) / Math.log(this.N)); }
  hijo(i, n) { return Math.max(this.rm * .8, this.B.r[i] * this.mengua(n)); }
};

/* ===== Pinza: dos placas que se juntan cada vez en un sitio distinto ===== */
SCENES.presspinch = class extends Prensa {
  init() { const { R } = this; this.caja(); this.alto = this.o('alto', () => .55); const X = this.X = this.hx - 42; for (const s of [-1, 1]) this.placa(s * X, 0, 38, this.hy * this.alto, { s }); this.cie = true; this.u = 0; this.m = R.r(-180, 180); this.suelta(R.r(-150, 150), R.r(-250, 0), R.r(TAU), this.h0); }
  mueve(dt) {
    const { P, R, B, X } = this, m = this.hy - P[0].hh; const g0 = Math.max(0, P[1].x - P[0].x - 76); this.u += this.compas(this, this.cie ? Math.max(0, Math.min(1 - this.u, (g0 - this.cabe(P[0], 1, 0, g0) - 6) / (2 * X - 80))) : this.u, this.vel / .85, dt) * (this.cie ? 1 : -1); let ay = Math.sin(this.t * 1.1) * m; if (B.n && (B.n < 9 || this.since > 2.5)) { let b = 0; for (let i = 1; i < B.n; i++) if (Math.abs(B.x[i] - this.m) < Math.abs(B.x[b] - this.m)) b = i; ay = B.y[b]; }
    for (const p of P) { p.x = lerp(p.s * X, this.m + p.s * 40, clamp(this.u)); p.y = this.sigue(p.y, clamp(ay, -m, m), dt * 480 * this.vel); } const g = Math.max(0, P[1].x - P[0].x - 76);
    if (this.cie && (this.u >= 1 || g <= this.cabe(P[0], 1, 0, g) + 6)) { this.cie = false; this.tg = null; this.pilla(P[0], 1, 0, g); this.S.fx('thud', .6); } else if (!this.cie && this.u <= 0) { this.cie = true; this.u = 0; this.tg = null; this.tope(P[0], -1, 0, .5); this.tope(P[1], 1, 0, .5); this.m = R.r(-240, 240); }
  }
  dibuja(g) { for (const p of this.P) { const x = lerp(p.px, p.x, g.a), y = lerp(p.py, p.y, g.a); for (const s of [-.5, .5]) this.barra(g, p.s * this.hx, y + p.hh * s, x, y + p.hh * s, 24); } }
};

/* ===== Martillo: corre por un carril, apunta y baja ===== */
SCENES.presshammer = class extends Prensa {
  init() { const { R } = this; this.caja({ v: 820 }); this.an = this.o('ancho', () => 175); this.y0 = -this.hy + 52; this.placa(0, this.y0, this.an, 46); this.fase = 0; this.u = 0; this.d = R.sign(); this.lim = this.hx - this.an - 4; this.suelta(R.r(-300, 300), R.r(-100, 100), R.r(TAU), this.h0); }
  mueve(dt) {
    const p = this.P[0], { B } = this, V = 2100 * this.vel * dt;
    if (this.fase === 0) { this.u += dt * this.vel / .42; if (B.n < 12 || this.since > 2) { let b = -1, m = 1e9; for (let i = 0; i < B.n; i++) { const c = Math.abs(B.x[i] - p.x) - B.y[i] * .5; if (c < m) { m = c; b = i; } } if (b >= 0) p.x = this.sigue(p.x, clamp(B.x[b] + B.vx[b] * .2, -this.lim, this.lim), dt * 1100 * this.vel); } else { p.x += this.d * dt * 1100 * this.vel; if (Math.abs(p.x) > this.lim) { p.x = clamp(p.x, -this.lim, this.lim); this.d *= -1; } } if (this.bt) { const f = this.libre(p, 0, 1) / 2100 / this.vel; p.tg ??= this.cae(.42 / this.vel + f); this.u = this.t >= p.tg - f ? 1 : 0; p.vq = 2100 * this.vel; } if (this.u >= 1) this.fase = 1; }
    else if (this.fase === 1) { if (this.avanza(p, 0, 1, this.compas(p, this.libre(p, 0, 1), 2100 * this.vel, dt), 1.4)) { this.fase = 2; p.tg = null; } }
    else { p.y -= V; if (p.y <= this.y0) { p.y = this.y0; this.fase = 0; this.u = 0; } }
  }
  dibuja(g) { const p = this.P[0], x = lerp(p.px, p.x, g.a), y = lerp(p.py, p.y, g.a); this.barra(g, -this.hx + 10, -this.hy + 4, this.hx - 10, -this.hy + 4, 20); this.barra(g, x, -this.hy, x, y, 54); }
};

/* ===== Disco: una bola maciza que rueda de un lado a otro del aro y duplica lo que pilla contra él ===== */
SCENES.pressdisc = class extends Prensa {
  init() { const { R } = this; this.caja({ T: 27, v: 680, kids: 2, area: PI * 490 * 490, llena: .7 }); this.Rw = 500; this.rd = this.o('rd', () => R.r(165, 195)); this.a = R.r(-.5, .5); this.rim = new Rim(this.Rw); const X = this.Rw - this.rd - 14; this.D = { x: -X, y: 0, px: -X, py: 0, vx: 0, vy: 0, R: this.rd, hw: 0, hh: 0, f: 0, g: 0 }; this.P.push(this.D); this.apunta(); this.suelta(R.r(100, 300), R.r(-150, 150), R.r(TAU), this.h0); }
  apunta() { const p = this.D, { B, R } = this, X = this.Rw - this.rd; let a = this.a + PI + R.r(-.75, .75); if (B.n && B.n < 12) { const i = R.i(0, B.n - 1); a = Math.atan2(B.y[i], B.x[i]); if (Math.hypot(Math.cos(a) * X - p.x, Math.sin(a) * X - p.y) < X * 1.3) a = this.a + PI + R.r(-.4, .4); } this.a = this.a0 = a; }
  /* mientras cruza, corrige hacia la bola que tiene más a mano */
  busca(dt) { const { B } = this; if (B.n > 40 && this.since < 1.5) return; let b = 0, m = 1e9; for (let i = 0; i < B.n; i++) { const a = Math.atan2(B.y[i], B.x[i]), c = Math.abs(angDiff(a, this.a)); if (Math.abs(angDiff(a, this.a0)) < 1.1 && c < m) { m = c; b = a; } } if (m < 9) this.a += clamp(angDiff(b, this.a), -1, 1) * Math.min(1, dt * 14); }
  mueve(dt) {
    const p = this.D, { B } = this; this.rim.step(dt); this.busca(dt); const cx = Math.cos(this.a), cy = Math.sin(this.a); let hay = false; for (let i = 0; i < B.n && !hay; i++) hay = Math.hypot(B.x[i], B.y[i]) > this.Rw - this.rd && (B.x[i] * cx + B.y[i] * cy) > .86 * Math.hypot(B.x[i], B.y[i]);
    const X = this.Rw - this.rd - (hay ? 2 * this.rb + 14 : 12), tx = cx * X - p.x, ty = cy * X - p.y, d = Math.hypot(tx, ty) || 1, V = this.compas(p, d, 1350 * this.vel, dt), fin = d <= V || p.x * cx + p.y * cy >= X, m = Math.min(V, d); if (!fin || d <= V) { p.x += tx / d * m; p.y += ty / d * m; } p.g += m / p.R * (tx > 0 ? 1 : -1); if (!fin) return; p.tg = null;
    const s = 20; for (let i = B.n - 1; i >= 0; i--) { const x = B.x[i] - p.x, y = B.y[i] - p.y, l = Math.hypot(x, y) || 1; if ((x * cx + y * cy) / l > .2 && this.land(p.x, p.y, Math.atan2(y, x), this.Rw)[2] - p.R - 2 * B.r[i] < s) { const q = Math.hypot(B.x[i], B.y[i]) || 1; this.dobla(i, B.x[i] / q, B.y[i] / q); } }
    this.S.fx('thud', .6, p.x / 500); this.apunta();
  }
  toca(i, p) { const { B } = this, r = B.r[i], dx = B.x[i] - p.x, dy = B.y[i] - p.y, d = Math.hypot(dx, dy) || 1, l = r + p.R; if (d < l) this.empuja(i, p, p.x + dx / d * l, p.y + dy / d * l, dx / d, dy / d); }
  paredes(i) { const { B } = this, d = Math.hypot(B.x[i], B.y[i]) || 1, r = B.r[i]; if (d + r < this.Rw - 7) return; const nx = B.x[i] / d, ny = B.y[i] / d, l = this.Rw - 8 - r, ya = B.b[i] > .75; B.x[i] = nx * l; B.y[i] = ny * l; if (this.bounce(i, nx, ny) && !ya) { this.S.next(.55, nx * .7); } }
  apared(i, nx, ny) { const { B } = this, d = Math.hypot(B.x[i], B.y[i]) || 1; return (B.x[i] * nx + B.y[i] * ny) / d > .5 ? Math.max(0, this.Rw - 8 - B.r[i] - d) : 1e9; }
  suelta(x, y, a, c, r = this.rb) { const d = Math.hypot(x, y) || 1, k = Math.min(1, (this.Rw - r - 9) / d), i = this.ball(x * k, y * k, a, c); if (i >= 0) this.B.r[i] = r; return i; }
  marco(g, e) { const { L } = this; g.disc(0, 0, this.Rw * e, L.pane, L.paneA * .6); this.ring(g, this.Rw * e, 0, TAU, 14, true, 1, 0); }
  pinta(g, p) { disco(this, g, lerp(p.px, p.x, g.a), lerp(p.py, p.y, g.a), p.R, p.g, Math.max(0, p.f)); }
};
/* disco de metal con radios, para que se vea girar */
function disco(s, g, x, y, r, a, f) { const { L } = s, c = s.colP(), hot = mixL(L.ramp.cy(s.pc), [1, 1, 1], f * .6), d = L.light ? mixL(c, [1, 1, 1], .25) : mixL(c, L.bg0, .72); g.shadow(x, y, r, .3); g.glow(x, y, r * 1.45, hot, .1 + f * .3); g.disc(x, y, r, c); g.disc(x, y, r - 9, d); for (let i = 0; i < 6; i++) { const q = a + i * TAU / 6; g.line(x + Math.cos(q) * r * .34, y + Math.sin(q) * r * .34, x + Math.cos(q) * r * .74, y + Math.sin(q) * r * .74, r * .13, hot, .85); } g.disc(x, y, r * .2, hot); }

/* ===== Pistones: salen por turnos de las dos paredes, a distintas alturas ===== */
SCENES.presspiston = class extends Prensa {
  init() { const { R } = this; this.caja({ T: 29, r: 28, v: 800, kids: 3 }); const n = this.n = this.o('n', () => R.pick([4, 5, 5])), al = 2 * this.hy / n, L = this.hx - 10; for (let i = 0; i < n; i++) { const s = i % 2 ? 1 : -1; this.placa(s * (this.hx + L - 26), -this.hy + al * (i + .5), L, al / 2 - 25, { s, L, e: 0, x0: s * (this.hx + L - 26) }); } this.prox = this.bt ? this.cae(.5, 1) * this.vel : .5; this.suelta(R.r(-200, 200), R.r(-200, 200), R.r(TAU), this.h0); }
  hueco(p, nx) { return nx === -p.s ? Math.max(0, nx > 0 ? this.hx - p.x - p.hw : p.x - p.hw + this.hx) : 1e9; }
  mueve(dt) {
    const { P, B, R } = this, V = 1500 * this.vel * dt; this.prox -= dt * this.vel; if (this.prox <= 0) { this.prox = this.bt ? (this.cae(.28 / this.vel, .5) - this.t) * this.vel : .28; const l = P.filter((p, i) => !p.e && !(P[i - 1] && P[i - 1].e) && !(P[i + 1] && P[i + 1].e)); if (l.length) { let q = R.pick(l); if (B.n < 10 || this.since > 1.5) { let m = 1e9; for (const p of l) for (let i = 0; i < B.n; i++) { const c = Math.abs(B.y[i] + B.vy[i] * .25 - p.y); if (c < m) { m = c; q = p; } } } q.e = 1; this.lanza(q, this.libre(q, -q.s, 0) / 1500 / this.vel); } }
    for (const p of P) if (p.e === 1) { if (this.avanza(p, -p.s, 0, this.compas(p, this.libre(p, -p.s, 0), 1500 * this.vel, dt, .5), .8)) { p.e = 2; p.tg = null; } } else if (p.e === 2) { p.x += p.s * V; if (p.s * (p.x - p.x0) >= 0) { p.x = p.x0; p.e = 0; } }
  }
  /* sólo se dibuja lo que asoma: cabeza y vástago */
  pinta(g, p) { const x = lerp(p.px, p.x, g.a), c = x - p.s * p.L, q = { ...p, x: c + p.s * 30, px: c + p.s * 30, hw: 30 }, far = p.s * (this.hx + 4); if (Math.abs(c + p.s * 60 - far) > 4 && p.s * (far - c) > 60) { this.barra(g, c + p.s * 50, p.y, far, p.y, p.hh * 1.5); } if (p.s * (far - c) < 62) { const h = p.s * (far - c) / 2; q.x = q.px = c + p.s * h; q.hw = Math.max(6, h); } this.metal(g, q); }
};

/* ===== Rodillo: va y viene por el suelo; la bola que aplasta contra el suelo o la pared sale convertida en dos ===== */
SCENES.pressroll = class extends Prensa {
  init() { const { R } = this; this.caja({ v: 1000, T: 24, kids: 3, llena: .7 }); this.rd = this.o('rd', () => 190); this.d = 1; const X = this.hx - this.rd - 4, Y = this.hy - this.rd - 5; this.P.push(this.D = { x: -X, y: Y, px: -X, py: Y, vx: 0, vy: 0, R: this.rd, hw: 0, hh: 0, f: 0, g: 0 }); this.suelta(R.r(0, 300), R.r(-200, 0), R.r(TAU), this.h0); }
  mueve(dt) {
    /* si hace rato que no pilla ninguna, tuerce un poco la trayectoria de unas cuantas hacia el camino del rodillo */
    if (this.since > 1.6) { const k = Math.min(2600, 900 * (this.since - 1)) * dt; for (let i = 0; i < Math.min(this.B.n, 6); i++) if (this.B.y[i] < this.hy - this.rd) this.B.vy[i] += k; }
    const p = this.D, { B, d } = this, V0 = lerp(1700, 950, clamp(B.n / 60)) * this.vel; let hay = false; for (let i = 0; i < B.n && !hay; i++) hay = (B.x[i] - p.x) * d > p.R * .5 && B.y[i] > p.y - p.R * .5; const l = this.hx - p.x * d - p.R - (hay ? 2 * this.rb + 6 : 4), V = this.compas(p, Math.max(0, l), V0, dt), m = Math.max(0, Math.min(V, l)); p.x += d * m; p.g += d * m / p.R; if (l <= V) { this.tope(p, d, 0, .7); this.d = -d; p.tg = null; }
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
  mueve(dt) { for (const p of this.P) if (this.avanza(p, p.d, 0, this.compas(p, this.libre(p, p.d, 0), 800 * this.vel, dt), .7)) { p.d *= -1; p.tg = null; } }
  hueco(p, nx) { return nx ? Math.max(0, nx > 0 ? this.hx - p.x - p.hw : p.x - p.hw + this.hx) : 1e9; }
  dibuja(g) { for (const p of this.P) this.barra(g, -this.hx, p.y, this.hx, p.y, 16); }
};

/* ===== Teclas: una fila de martillos que bajan uno tras otro, como un piano ===== */
SCENES.presskeys = class extends Prensa {
  init() { const { R } = this; this.caja({ v: 820, r: 28 }); const n = this.n = this.o('n', () => R.pick([4, 5, 5])), an = 2 * this.hx / n; this.y0 = -this.hy + 44; for (let i = 0; i < n; i++) { const b = i === 0 ? 1 : i === n - 1 ? -1 : 0; this.placa(-this.hx + an * (i + .5) - b * 10, this.y0, an / 2 - 26 + Math.abs(b) * 10, 40, { e: 0 }); } this.k = 0; this.d = 1; this.prox = this.bt ? this.cae(.5, 1) * this.vel : .5; this.suelta(R.r(-200, 200), R.r(0, 200), R.r(TAU), this.h0); }
  hueco(p, nx, ny) { return ny > 0 ? Math.max(0, this.hy - p.y - p.hh) : 1e9; }
  mueve(dt) {
    const { P, B } = this, V = 1800 * this.vel * dt; this.prox -= dt * this.vel; if (this.prox <= 0) { this.prox = this.bt ? (this.cae(.3 / this.vel, .5) - this.t) * this.vel : .3; if (this.k + this.d < 0 || this.k + this.d >= this.n) this.d *= -1; this.k += this.d; let p = P[this.k]; if (this.since > 1.6 && B.n) { let m = 1e9; for (const q of P) if (!q.e) for (let i = 0; i < B.n; i++) { const c = Math.abs(B.x[i] + B.vx[i] * .22 - q.x) - B.y[i] * .1; if (c < m) { m = c; p = q; } } } if (!p.e) { p.e = 1; this.lanza(p, this.libre(p, 0, 1) / 1800 / this.vel); } }
    for (const p of P) if (p.e === 1) { if (this.avanza(p, 0, 1, this.compas(p, this.libre(p, 0, 1), 1800 * this.vel, dt, .5), .9)) { p.e = 2; p.tg = null; } } else if (p.e === 2) { p.y -= V; if (p.y <= this.y0) { p.y = this.y0; p.e = 0; } }
  }
  /* la columna llega hasta el techo: por encima de la cabeza no cabe ninguna bola, sólo se aparta a un lado */
  toca(i, p) { const { B } = this, r = B.r[i], dx = B.x[i] - p.x; if (B.y[i] > p.y + p.hh * .4) return super.toca(i, p); if (Math.abs(dx) >= p.hw + r) return; let s = Math.sign(dx) || 1; if (Math.abs(p.x + s * (p.hw + r)) > this.hx - r) s = -s; B.x[i] = p.x + s * (p.hw + r); this.bounce(i, -s, 0); }
  dibuja(g) { for (const p of this.P) this.barra(g, p.x, -this.hy, p.x, lerp(p.py, p.y, g.a), p.hw * 1.5); }
};
