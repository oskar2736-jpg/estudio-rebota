/* scenes6.js: muralla de ladrillos y tablero de clavos. */
'use strict';

/* ===== Muralla: aros de ladrillos que giran; cada pocos rotos sale otra bola ===== */
SCENES.bricks = class extends Scene {
  init() {
    const { R } = this; this.cy = -30; const n = this.nl = this.o('nl', () => R.i(5, 7)), r0 = 190, r1 = 496, th = (r1 - r0) / n; this.th = th; this.lay = []; this.h0 = R.n(); this.tot = 0; const sp = R.r(.7, 1.6), w0 = R.sign(), span = R.r(.7, 1.1);
    for (let i = 0; i < n; i++) { const r = r0 + (i + .5) * th, m = Math.round(TAU * r / R.r(62, 84)); this.lay.push({ r, m, a: R.r(TAU), w: w0 * (i % 2 ? -1 : 1) * R.r(.10, .24) * sp, on: new Uint8Array(m).fill(1), h: this.h0 + i / n * span, left: m }); this.tot += m; }
    this.B = new Balls(90); this.v = 520; const a = R.r(TAU); this.B.add(0, 0, Math.cos(a) * this.v, Math.sin(a) * this.v, 15 * this.tb, this.h0 + .5); this.brk = 0; this.every = this.o('every', () => R.i(14, 18)); this.rim = new Rim(520); this.mode = 0; this.fl = 0; this.left = this.tot; this.quiet = 0;
  }
  update(dt) {
    const { B, S, R, lay, th } = this, t = this.t, H = 4, h = dt / H; B.save(); this.rim.step(dt); this.heat = this.brk / this.tot; this.v = lerp(520, 1000, this.heat); this.quiet += dt; for (const l of lay) l.a += l.w * dt; for (let i = 0; i < B.n; i++) if (B.b[i] > 0) B.b[i] -= dt * 5;
    for (let s = 0; s < H; s++) {
      B.move(h); if (B.n > 1 && !this.mode) B.collide(1, .8, null, 15 * this.tb); if (this.mode) continue;
      for (let i = 0; i < B.n; i++) {
        const x = B.x[i], y = B.y[i], d = Math.hypot(x, y) || 1, r = B.r[i]; if (d + r > 516) { const nx = x / d, ny = y / d, v = B.vx[i] * nx + B.vy[i] * ny; B.x[i] = nx * (516 - r); B.y[i] = ny * (516 - r); if (v > 0) { B.vx[i] -= 2 * v * nx; B.vy[i] -= 2 * v * ny; this.rim.hit(Math.atan2(ny, nx), 200); this.jit(i); } continue; }
        const lo = Math.floor((d - r - 190) / th), hi = Math.floor((d + r - 190) / th), an = Math.atan2(y, x); let hit = 0; for (let k = Math.max(0, lo); k <= Math.min(lay.length - 1, hi) && !hit; k++) { const l = lay[k], st = TAU / l.m, c = Math.floor(mod(an - l.a, TAU) / st); for (const o of [0, 1, -1]) { const j = mod(c + o, l.m); if (!l.on[j]) continue; const a0 = l.a + j * st, rel = angDiff(an, a0 + st / 2), ca = a0 + st / 2 + clamp(rel, -st / 2 + .012, st / 2 - .012), cr = clamp(d, l.r - th / 2 + 2, l.r + th / 2 - 2), px = Math.cos(ca) * cr, py = Math.sin(ca) * cr, dx = x - px, dy = y - py, q = Math.hypot(dx, dy); if (q >= r) continue; const nx = q > 1e-3 ? dx / q : -x / d, ny = q > 1e-3 ? dy / q : -y / d, v = B.vx[i] * nx + B.vy[i] * ny; if (v < 0) { B.vx[i] -= 2 * v * nx; B.vy[i] -= 2 * v * ny; } B.x[i] += nx * (r - q); B.y[i] += ny * (r - q); this.crash(k, j, i); hit = 1; break; } } if (hit) this.jit(i);
      }
    }
    if (!this.mode && (this.quiet > 1.1 || this.left < 10)) { let best = null, bd = 1e9; for (let i = 0; i < B.n; i++) { bd = 1e9; best = null; for (const l of lay) if (l.left) for (let j = 0; j < l.m; j++) if (l.on[j]) { const a = l.a + (j + .5) / l.m * TAU, dx = Math.cos(a) * l.r - B.x[i], dy = Math.sin(a) * l.r - B.y[i], d = Math.hypot(dx, dy); if (d < bd) { bd = d; best = [dx / d, dy / d]; } } if (best) { const k = Math.min(1, dt * 4); B.vx[i] += (best[0] * this.v - B.vx[i]) * k; B.vy[i] += (best[1] * this.v - B.vy[i]) * k; } } }
    if (!this.mode && this.left <= 0) { this.mode = 1; this.q = t; S.finale(); this.shake(46); this.fl = .35; this.fx.wave(0, 0, 100, 1300, 36, this.L.ink, 1.1); for (let i = 0; i < B.n; i++) { const d = Math.hypot(B.x[i], B.y[i]) || 1; B.vx[i] = B.x[i] / d * 1500 + B.vx[i] * .3; B.vy[i] = B.y[i] / d * 1500 + B.vy[i] * .3; } this.finish(2); } if (t > 75) this.finish(1);
  }
  jit(i) { const { B, R } = this, j = R.r(-.09, .09), a = B.vx[i], b = B.vy[i], k = this.v / (Math.hypot(a, b) || 1); B.vx[i] = (a - b * j) * k; B.vy[i] = (b + a * j) * k; B.b[i] = 1; }
  crash(k, j, i) {
    const { B, S, R } = this, l = this.lay[k]; l.on[j] = 0; l.left--; this.left--; this.brk++; this.quiet = 0; const a = l.a + (j + .5) / l.m * TAU, x = Math.cos(a) * l.r, y = Math.sin(a) * l.r, c = this.L.ramp.cy(l.h + j / l.m * .12); for (let q = 0; q < 6; q++) this.fx.shard(x + R.r(-22, 22), y + R.r(-14, 14), Math.cos(a) * R.r(-60, 340) + R.r(-190, 190), Math.sin(a) * R.r(-60, 340) + R.r(-190, 190), R.r(12, 30), R.r(9, 18), c, R.r(.6, 1.05), 900); this.fx.wave(x, y, 14, 84, 7, c, .35); S.hit(clamp(1 - k / this.nl + R.r(-.12, .12)), B.n < 8 ? .75 : .5, x / 500); if (B.n < 10) S.fx('tick', .5, x / 500); this.shake(4); if (l.left === 0) { S.fx('shatter', .5); this.shake(16); this.fx.wave(0, 0, l.r, l.r + 200, 16, c, .7); }
    if (this.brk % this.every === 0 && B.n < 46) { const v = this.v, q = R.r(TAU), n = B.add(B.x[i], B.y[i], Math.cos(q) * v, Math.sin(q) * v, 15 * this.tb, B.c[i] + .11); S.fx('pop', .5, x / 500, 1.1); }
  }
  render(g) {
    const { B, L, lay, th } = this, A = g.a, z = this.mode ? 1 - .1 * smooth(0, 1, this.t - this.q) : 1; this.cam(g, 0, -this.cy, z); if (this.fl > 0) { g.flash([1, 1, 1], this.fl); this.fl -= .03 * this.k60; } if (!this.mode) { g.disc(0, 0, 516 * this.in(.5), L.pane, L.paneA * .8); this.rim.draw(g, 0, 0, 7, L.ink, .9, null, this.in(.5)); }
    lay.forEach((l, k) => { const st = TAU / l.m, e = backOut((this.t - k * .05) / .5), g2 = 5 / l.r; for (let j = 0; j < l.m; j++) if (l.on[j]) { const c = L.ramp.cy(l.h + j / l.m * .12), a = l.a + j * st; g.arc(0, 0, l.r * lerp(1.3, 1, e), (th - 6) * e, a + g2, a + st - g2, c, 1, 0, false); g.arc(0, 0, l.r * lerp(1.3, 1, e) + th * .28, 4, a + g2 * 2, a + st - g2 * 2, mixL(c, [1, 1, 1], .4), .55, 0, false); } });
    this.tails(g, B, .12, 1.7, .5); for (let i = 0; i < B.n; i++) { const x = B.gx(i, A), y = B.gy(i, A), c = L.ramp.cy(B.c[i]); g.shadow(x, y, 15 * this.tb, .25); g.glow(x, y, 60 * this.tb, c, .4); g.ball(x, y, 15 * this.tb * (1 + Math.max(0, B.b[i]) * .2), mixL(c, [1, 1, 1], L.light ? .1 : .5)); } this.fx.draw(g);
  }
};

/* ===== Clavos: las bolas rebotan entre clavos y forman una campana perfecta ===== */
SCENES.plinko = class extends Scene {
  init() {
    const { R } = this; const z = this.z = Math.max(.6, this.tb); this.B = new Balls(Math.round(750 / z ** 2)); this.r = 11 * z; const nb = this.nb = 2 * Math.round(20.5 / z - .5) + 1, bw = this.bw = 24.4 * z; this.F = 740; this.pk = []; const sx = R.pick([96, 102, 108]), sy = R.r(78, 86), rows = this.rows = 7; this.top = -730; this.lid = -850; for (let j = 0; j < rows; j++) { const o = j & 1 ? .5 : 0; for (let i = -5; i <= 5; i++) { const x = (i + o) * sx; if (Math.abs(x) < 462) this.pk.push([x, this.top + j * sy, -9, j]); } } this.pb = this.top + (rows - 1) * sy; this.sy = sy; this.sx = sx;
    const sg = R.r(5.4, 6.6) / z, pkH = 26 / z, bim = this.o('bim', () => R.chance(.22) ? 1 : 0) ? 7.5 / z : 0, gz = 32 / z ** 2; this.quota = []; let M = 0; for (let i = 0; i < nb; i++) { const u = i - (nb - 1) / 2, f = bim ? .92 * (Math.exp(-((u - bim) ** 2) / gz) + Math.exp(-((u + bim) ** 2) / gz)) : Math.exp(-u * u / (2 * sg * sg)); const q = Math.round(pkH * f); this.quota.push(q); M += q; } this.M = M; this.bim = bim; this.cnt = new Int32Array(nb); this.done = false; this.rel = 0; this.T = R.r(20, 23); this.st = []; this.h0 = R.n(); this.cm = this.o('cm', () => R.i(0, 2)); this.mode = 0; this.fl = 0; this.land = 0;
  }
  col(b, k, i) { return this.cm === 0 ? this.h0 + b / this.nb * .95 : this.cm === 1 ? this.h0 + i / this.M * .95 : this.h0 + k * this.z / 26 * .7; }
  update(dt) {
    const { B, S, R, pk, r, bw, nb } = this, t = this.t, H = 3, h = dt / H, dz = 22.2 * this.z, V = lerp(1000, 1250, this.heat), alto = b => this.F - 5 - (b < 0 || b >= nb ? 0 : this.cnt[b]) * dz; B.save(); this.heat = clamp(this.land / this.M);
    // siempre hay unas cuantas en el aire; cada vez más
    if (!this.mode && t > .3) { const lim = Math.min(160 / this.z ** 2, 1 + 150 / this.z ** 2 * Math.pow(t / this.T, 1.15)); if (B.n < lim && t > (this.nx || 0)) { this.nx = t + .03; const a = PI / 2 + R.r(-1.1, 1.1), i = B.add((this.bim ? R.sign() * 180 : 0) + R.r(-26, 26), this.lid + r + 4, Math.cos(a) * V, Math.sin(a) * V, r, 0); if (i >= 0) { B.c[i] = this.h0 + this.rel / this.M * .95; this.rel++; } } }
    if (this.mode < 2) B.ritmo(V, Math.min(1, dt * 5));
    for (let s = 0; s < H; s++) { B.move(h); if (this.mode === 2) continue; if (B.n > 1) B.collide(1, .8, null, r); for (let i = B.n - 1; i >= 0; i--) {
      if (Math.abs(B.x[i]) > 500 - r) { const q = Math.sign(B.x[i]); B.x[i] = q * (500 - r); B.vx[i] = -q * Math.abs(B.vx[i]); } if (B.y[i] < this.lid + r) { B.y[i] = this.lid + r; B.vy[i] = Math.abs(B.vy[i]); }
      const x = B.x[i], y = B.y[i]; if (y < this.pb + 30) { const j = Math.round((y - this.top) / this.sy); for (let q = Math.max(0, j - 1); q <= Math.min(this.rows - 1, j + 1); q++) { const o = q & 1 ? .5 : 0, c = Math.round(x / this.sx - o), px = (c + o) * this.sx, py = this.top + q * this.sy, dx = B.x[i] - px, dy = B.y[i] - py, m = r + 9, d = Math.hypot(dx, dy); if (d < m && Math.abs(px) < 462) { const nx = d > .01 ? dx / d : 1, ny = d > .01 ? dy / d : 0, v = B.vx[i] * nx + B.vy[i] * ny; B.x[i] = px + nx * m; B.y[i] = py + ny * m; if (v < 0) { B.vx[i] -= 2 * nx * v; B.vy[i] -= 2 * ny * v; if (v < -200) { for (const k of pk) if (k[3] === q && Math.abs(k[0] - px) < 1) { k[2] = t; break; } S.hit(clamp(.5 + px / 1000), lerp(.6, .3, this.heat), px / 500); } } } } continue; }
      // el montón: se queda donde aún cabe en la campana y rebota donde ya está llena
      const b = clamp(Math.floor(x / bw + nb / 2), 0, nb - 1), T = alto(b), lado = Math.sign(B.vx[i]), b2 = clamp(Math.floor((x + lado * r) / bw + nb / 2), 0, nb - 1); if (y + r > T) {
        let c0 = -1; if (!this.mode) for (let d = 0; d < 4 && c0 < 0; d++) for (const q of [b - d * lado, b + d * lado]) if (q >= 0 && q < nb && this.cnt[q] < this.quota[q] && this.cnt[q] <= this.cnt[b]) { c0 = q; break; }   // rueda hasta el hueco de al lado
        if (c0 >= 0) { const b = c0, k = this.cnt[b]++, tx = (b - (nb - 1) / 2) * bw, c = this.col(b, k, this.land); this.st.push({ x: tx, y: this.F - 13 * this.z - (k + .5) * dz, x0: x - tx, y0: y - (this.F - 13 * this.z - (k + .5) * dz), c, b, k, t }); S.out(S.deg(Math.round(b / nb * 14)) + 12, .3, tx / 500); B.del(i); this.land++; continue; }
        if (y > T + 4 && B.vy[i] < 0) B.y[i] -= 4; else B.y[i] = Math.max(T - r, y - 6); B.vy[i] = -Math.abs(B.vy[i]);
      } else if (y > alto(b2) + 2) B.vx[i] = -B.vx[i];
    } }
    if (this.land >= this.M * .97) this.q4 = (this.q4 || 0) + dt; if (!this.mode && (this.land >= this.M || this.q4 > 1.6 || t > 55)) { this.mode = 1; this.q = t; S.fx('whoosh', .5); } if (this.mode === 1) { const u = t - this.q, n = Math.floor(u * 22); if (n !== Math.floor((u - dt) * 22) && n < 22) S.step(n, .55, Math.sin(n) * .5); if (u > 1.5) { this.mode = 2; this.q = t; S.finale(); this.shake(34); this.fl = .3; this.fx.wave(0, this.F, 60, 1300, 30, this.L.ink, 1.1); for (const p of this.st) { B.add(p.x, p.y, 0, 0, this.r, p.c); } this.st.length = 0; for (let i = 0; i < B.n; i++) { const dx = B.x[i] + R.r(-60, 60), dy = B.y[i] - 420 + R.r(-60, 60), d = Math.hypot(dx, dy) || 1, v = R.r(500, 1500); B.vx[i] = dx / d * v; B.vy[i] = dy / d * v; } this.finish(2.5); } }
  }
  render(g) {
    const { B, L, pk } = this, A = g.a, t = this.t; this.cam(g); if (this.fl > 0) { g.flash([1, 1, 1], this.fl); this.fl -= .03 * this.k60; } const o = this.mode === 2 ? 1 - clamp((t - this.q) * 3) : 1, e = this.in(.6) * o, w = mixL(L.ink, L.bg0, L.dark ? .35 : .15);
    if (!this.mode || this.mode === 1) { g.rb(); for (let i = 0; i < this.nb; i++) g.rp((i - (this.nb - 1) / 2) * this.bw, this.F - 16 - this.quota[i] * 22.2 * this.z, 5, L.ink, (L.light ? .28 : .22) * e); g.re(); } g.box(0, this.F, 1016 * e, 10, 0, 5, L.ink, 1); if (o > 0) { g.box(0, this.lid - 5, 1016 * e, 10, 0, 5, L.ink, o); for (const q of [-1, 1]) g.box(q * 505, (this.F + this.lid) / 2, 10, (this.F - this.lid) * e, 0, 5, L.ink, o); }
    for (const p of pk) { const u = Math.exp(-(t - p[2]) * 7), c = L.ramp.cy(this.h0 + (p[0] + 500) / 1000 * .95), k = backOut((t * 1.8 - p[3] * .05) / .4); if (k <= 0) continue; if (u > .08) g.glow(p[0], p[1], 56, c, u * .6 * o); g.disc(p[0], p[1], 9 * k * (1 + u * .35) * o, mixL(w, c, Math.min(1, u * 1.6)), 1); }
    for (const p of this.st) { const z = Math.exp(-(t - p.t) * 22); let y = p.y + p.y0 * z, k = 1; if (this.mode === 1) { const v = t - this.q - Math.abs(p.b - (this.nb - 1) / 2) * .035 * this.z, j = v > 0 && v < .5 ? Math.sin(v / .5 * PI) : 0; y -= j * (16 + p.k * 2.4 * this.z); k = 1 + j * .12; } const c = L.ramp.cy(p.c), n = Math.exp(-(t - p.t) * 6); g.ball(p.x + p.x0 * z, y, this.r * k, n > .05 ? mixL(c, [1, 1, 1], n * .6) : c); }
    if (B.n < 150) for (let i = 0; i < B.n; i++) { g.shadow(B.gx(i, A), B.gy(i, A), this.r, .2); g.glow(B.gx(i, A), B.gy(i, A), 34, L.ramp.cy(B.c[i]), .2); } for (let i = 0; i < B.n; i++) g.ball(B.gx(i, A), B.gy(i, A), this.r, L.ramp.cy(B.c[i])); this.fx.draw(g);
  }
};
