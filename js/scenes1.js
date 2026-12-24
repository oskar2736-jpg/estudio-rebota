/* scenes1.js: bolas que rebotan. Cada clase es una mecánica. */
'use strict';

/* ===== Multiplica: cada golpe con la pared crea otra bola hasta reventar ===== */
SCENES.multiply = class extends Scene {
  init() {
    const { R } = this; this.sides = this.o('sides', () => R.pick([0, 0, 0, 6, 5, 4, 8, 3])); this.C = 502; this.rim = new Rim(this.C, this.sides); this.rim.w = this.sides ? R.sign() * R.r(.16, .34) : 0; this.cy = -30;
    const area = this.sides ? .5 * this.sides * this.C ** 2 * Math.sin(TAU / this.sides) : PI * this.C ** 2;
    this.r0 = R.r(30, 36) * this.tb; this.r1 = this.o('size', () => R.r(12.5, 15)) * this.tb; this.N = Math.min(1700, Math.round(area * .82 / (PI * this.r1 ** 2))); this.rb = this.r0;
    this.g = this.o('g', () => R.pick([1500, 1500, 1100, 700])); this.B = new Balls(this.N + 60); this.h0 = R.n(); this.hs = R.r(.03, .075) * R.sign(); this.T = R.r(32, 36);
    const B = this.B, a = R.r(-.6, .6); B.add(a * 120, -210, R.sign() * R.r(260, 420), -R.r(120, 340), this.r0, this.h0); this.mode = 0; this.q = 0;
  }
  goal() { const t = this.t; return t < 9 ? Math.pow(2, t * .737) + 1 : 100 * Math.pow(this.N / 100, clamp((t - 9) / (this.T - 9))); }
  spawn(i) {
    const B = this.B, R = this.R; if (B.n >= this.N || B.n >= this.goal()) return; const sp = Math.max(420, Math.hypot(B.vx[i], B.vy[i])), a = Math.atan2(B.vy[i], B.vx[i]) + R.sign() * R.r(.35, 1.0);
    const j = B.add(B.x[i], B.y[i], Math.cos(a) * sp, Math.sin(a) * sp, this.rb, B.c[i] + this.hs * R.r(.2, 1.8)); B.lx[j] = B.x[i]; B.ly[j] = B.y[i]; B.a[i] = B.a[j] = .22;
  }
  update(dt) {
    const { B, rim, S, R } = this, H = B.n > 500 ? 8 : B.n > 220 ? 5 : 2, h = dt / H; rim.step(dt); B.save(); this.heat = Math.log(B.n) / Math.log(this.N);
    const want = lerp(this.r0, this.r1, clamp(Math.log2(B.n) / Math.log2(this.N))); this.rb += (want - this.rb) * Math.min(1, dt * 3); for (let i = 0; i < B.n; i++) { B.r[i] = this.rb; if (B.a[i] > 0) B.a[i] -= dt; if (B.b[i] > 0) B.b[i] -= dt * 4; }
    const dens = B.n * this.rb ** 2 / (this.N * this.r1 ** 2), ew = lerp(1.0, .72, smooth(.12, .8, dens)), eb = lerp(.96, .35, smooth(.1, .7, dens)), n0 = B.n;
    for (let s = 0; s < H; s++) {
      B.move(h, this.g); if (n0 > 1) B.collide(eb, .95, null, this.rb);
      if (this.mode < 2) for (let i = 0; i < B.n; i++) {
        const x = B.x[i], y = B.y[i], d = Math.hypot(x, y); if (d < this.C * .3 && this.sides !== 3) continue; let nx, ny, pen, L = this.C;
        if (!this.sides) { pen = d + B.r[i] - L; nx = x / d; ny = y / d; }
        else { const k = PI / this.sides, a = Math.atan2(y, x) - rim.rot, j = Math.round((a - k) / (2 * k)) * 2 * k + k + rim.rot; nx = Math.cos(j); ny = Math.sin(j); pen = x * nx + y * ny + B.r[i] - L * Math.cos(k); }
        if (pen <= 0) continue; B.x[i] -= nx * pen; B.y[i] -= ny * pen; const wx = -rim.w * B.y[i], wy = rim.w * B.x[i], v = (B.vx[i] - wx) * nx + (B.vy[i] - wy) * ny; if (v <= 0) continue;
        B.vx[i] -= nx * v * (1 + ew); B.vy[i] -= ny * v * (1 + ew);
        if (v > 90) {
          const a = Math.atan2(ny, nx), q = clamp(v / 1100); rim.hit(Math.atan2(B.y[i], B.x[i]), v * (n0 < 30 ? .42 : .16) * (1 - dens * .6)); B.b[i] = 1;
          S.hit(clamp(1 - (B.y[i] + this.C) / (2 * this.C)) * .7 + R.r(.3), .25 + q * .6, B.x[i] / 500); if (n0 < 90) this.fx.wave(B.x[i] + nx * B.r[i], this.cy + B.y[i] + ny * B.r[i], 4, 46 + q * 50, 5, this.L.ramp.cy(B.c[i]), .4);
          if (B.a[i] <= 0) this.spawn(i);
        }
      }
    }
    if (this.mode === 0) {
      if (B.n < Math.min(this.goal() * .86, this.N) && this.t > 3) this.spawn(R.i(0, B.n - 1));
      if (B.n >= this.N - 1 || this.t > this.T + 3) { this.mode = 1; this.q = this.t; S.fx('riser', .7); }
    } else if (this.mode === 1) {                       // ola de mosaico y tensión
      const u = this.t - this.q, f = u * 460; this.sh = Math.max(this.sh, 9 * u * u);
      for (let i = 0; i < B.n; i++) { const d = Math.hypot(B.x[i], B.y[i]); if (d < f && B.m[i] === 1) { B.m[i] = 1.001; B.c[i] = d / 620 + Math.atan2(B.y[i], B.x[i]) / TAU * (this.sides || 0 ? 1 : 1) + this.h0; B.b[i] = 1; } B.vx[i] += R.r(-30, 30) * u; B.vy[i] += R.r(-60, 20) * u; }
      if (Math.floor(u * 14) !== Math.floor((u - dt) * 14)) S.step(Math.floor(u * 14) - 2, .5, Math.sin(u * 20) * .6);
      if (u > 1.65) {
        this.mode = 2; this.q = this.t; S.finale(); this.shake(46); this.fl = 1; this.slow = .3; this.g = 1500;
        for (let i = 0; i < B.n; i++) { const d = Math.hypot(B.x[i], B.y[i]) || 1, v = R.r(260, 900) + d * 1.6; B.vx[i] = B.x[i] / d * v; B.vy[i] = B.y[i] / d * v - 260; }
        for (let i = 0; i < 90; i++) { const a = i / 90 * TAU, r = rim.rad(a), k = a + rim.rot; this.fx.shard(Math.cos(k) * r, this.cy + Math.sin(k) * r, Math.cos(k) * R.r(200, 700), Math.sin(k) * R.r(200, 700) - 100, R.r(18, 40), 8, this.L.ink, 1.6); }
        this.fx.wave(0, this.cy, 300, 1200, 30, this.L.ink, .9);
      }
    } else { const u = this.t - this.q; this.slow = lerp(.3, 1, smooth(.35, .9, u)); if (u > 2.6) this.finish(.5); for (let i = B.n - 1; i >= 0; i--) if (B.y[i] > 1100 || Math.abs(B.x[i]) > 760) B.del(i); }
  }
  render(g) {
    const { B, L, cy } = this, A = g.a, k = this.in(.55); this.cam(g, 0, -cy, 1); if (this.fl) { g.flash([1, 1, 1], this.fl * .5); this.fl = Math.max(0, this.fl - .06); }
    if (B.n < 260) this.tails(g, B, .16, 1.75, lerp(.5, .16, B.n / 260)); else g.fade('trail', .5);
    if (this.mode < 2) { const f = L.pane, fa = L.paneA; if (this.sides) g.gon(0, 0, this.C * k, this.sides, 0, this.rim.rot + PI / this.sides + PI / 2, f, fa); else g.disc(0, 0, this.C * k, f, fa); this.rim.draw(g, 0, 0, 9, L.ink, .95, L.ramp.cy(this.h0 + this.t * .05), k); }
    if (B.n < 160) for (let i = 0; i < B.n; i++) { const x = B.gx(i, A), y = B.gy(i, A); g.shadow(x, y, B.r[i], .2); g.glow(x, y, B.r[i] * 3.4, L.ramp.cy(B.c[i]), lerp(.4, .1, B.n / 160)); }
    for (let i = 0; i < B.n; i++) { const c = L.ramp.cy(B.c[i]), b = B.b[i]; g.ball(B.gx(i, A), B.gy(i, A), B.r[i] * k * (1 + Math.max(0, b) * .12) + .4, b > .05 ? mixL(c, [1, 1, 1], b * .45) : c); }
    g.cam(0, 0); this.fx.draw(g);
  }
};

/* ===== Escape: anillos con hueco; al salir uno se rompe y las bolas se duplican ===== */
SCENES.escape = class extends Scene {
  init() {
    const { R } = this, n = this.n = this.o('n', () => R.i(16, 20)); this.cy = -30; const cnt = [1]; for (let i = 1; i < n; i++) cnt.push(i < 6 ? cnt[i - 1] + 2 : Math.ceil(cnt[i - 1] * 1.36)); this.cnt = cnt; this.rings = []; const w = R.sign(), style = R.i(0, 2), h = R.n(), sp = R.r(.7, 1.5);
    for (let i = 0; i < n; i++) { const u = i / (n - 1); const Q = lerp(112, 502, u), v = lerp(560, 960, u), Ti = lerp(1.8, .5, u ** 1.2), rb = lerp(15, 10, clamp(cnt[i] / 260)); this.rings.push({ R: Q, h: clamp(PI * (1.5 * Q / v) / (cnt[i] * Ti) + rb * .85 / Q, rb * 1.5 / Q, .62), a: style === 1 ? i * .5 + R.r(.1) : R.r(TAU), w: (style === 0 ? w * (i % 2 ? 1 : -1) : w) * (style === 2 ? lerp(1.6, .5, u) : 1) * sp * R.r(.75, 1.2), c: h + u * R.r(.8, 1), f: 0 }); }
    this.k = 0; this.B = new Balls(560); this.r = 15 * this.tb; const a = R.r(TAU); this.B.add(0, 0, Math.cos(a) * 480, Math.sin(a) * 480, this.r, h); this.g = this.o('g', () => R.pick([300, 520, 760])); this.since = 0; this.v = 560; this.h0 = h; this.cap = this.o('cap', () => 520); this.fl = 0;
  }
  smash(q, i) {
    const { R, S, B } = this, c = this.L.ramp.cy(q.c), m = Math.round(q.R * TAU / 22), k = this.k; this.k++; this.since = 0; this.v = lerp(560, 980, this.k / this.n);
    for (let j = 0; j < m; j++) { const a = q.a + q.h + (TAU - 2 * q.h) * (j + .5) / m, d = R.r(60, 460); this.fx.shard(Math.cos(a) * q.R, Math.sin(a) * q.R, Math.cos(a) * d - Math.sin(a) * q.w * q.R * .6, Math.sin(a) * d + Math.cos(a) * q.w * q.R * .6, 20, 9, c, R.r(.7, 1.3), 760); }
    this.fx.wave(B.x[i], B.y[i], 10, 190, 14, c, .55); this.shake(10 + k * 1.4); this.fl = .10;
    S.fx('shatter', .42 + .03 * k, B.x[i] / 500, .85 + k * .045); S.step(k + 2, .85); S.step(k + 4, .6);
    const n = B.n, add = Math.min(this.cap - n, (this.cnt[this.k] || Math.round(n * 1.6)) - n); for (let j = 0; j < add; j++) { const s = j % n, a = Math.atan2(B.vy[s], B.vx[s]) + R.sign() * R.r(.4, 1.4), v = Math.hypot(B.vx[s], B.vy[s]); B.add(B.x[s] + R.r(-3, 3), B.y[s] + R.r(-3, 3), Math.cos(a) * v, Math.sin(a) * v, this.r, B.c[s] + R.r(.03, .1)); }
    if (this.k >= this.n) { S.finale(); this.shake(50); this.fl = .5; this.fx.wave(0, 0, 200, 1300, 34, this.L.ink, 1); this.finish(3.1); for (let j = 0; j < B.n; j++) { const d = Math.hypot(B.x[j], B.y[j]) || 1, v = R.r(500, 1100); B.vx[j] += B.x[j] / d * v; B.vy[j] += B.y[j] / d * v - 200; } }
  }
  update(dt) {
    const { B, S } = this, H = 3, h = dt / H; B.save(); this.since += dt; this.heat = this.k / this.n; const want = lerp(15, 10, clamp(B.n / 260)) * this.tb; this.r += (want - this.r) * dt * 3; for (let i = 0; i < B.n; i++) { B.r[i] = this.r; if (B.b[i] > 0) B.b[i] -= dt * 4; }
    this.rings.forEach((q, i) => { q.a += q.w * dt; if (q.f > 0) q.f -= dt * 4; }); const q0 = this.rings[this.k]; if (q0 && this.since > 2.8) q0.h = Math.min(1.5, q0.h + dt * .20 * (this.since - 2.6));
    for (let s = 0; s < H; s++) {
      B.move(h, this.g); if (B.n > 1 && B.n < 540) B.collide(.98, .8, null, this.r);
      for (let i = 0; i < B.n; i++) {
        const q = this.rings[this.k]; if (!q) break; const x = B.x[i], y = B.y[i], d = Math.hypot(x, y); if (d + B.r[i] < q.R - 5) continue;
        const a = Math.atan2(y, x), hb = B.r[i] * .8 / q.R; if (Math.abs(angDiff(a, q.a)) < q.h - hb) { if (d > q.R + 2) { this.smash(q, i); } continue; }
        const nx = x / d, ny = y / d, v = B.vx[i] * nx + B.vy[i] * ny; B.x[i] = nx * (q.R - 5 - B.r[i]); B.y[i] = ny * (q.R - 5 - B.r[i]);
        if (v > 0) { B.vx[i] -= 2 * v * nx; B.vy[i] -= 2 * v * ny; const sp = Math.hypot(B.vx[i], B.vy[i]), k = lerp(1, this.v / sp, .35); const j = this.R.r(-.06, .06); const cx = B.vx[i] * k, cy = B.vy[i] * k; B.vx[i] = cx - cy * j; B.vy[i] = cy + cx * j; q.f = Math.max(q.f, B.n < 30 ? .7 : .25); B.b[i] = 1; if (v > 120) S.hit(.25 + .6 * (this.k / this.n) + this.R.r(-.2, .25), B.n < 12 ? .6 : .35, x / 500); }
      }
    }
    if (this.t > 75) this.finish(1);
  }
  render(g) {
    const { B, L } = this, A = g.a; this.cam(g, 0, -this.cy, 1 - .10 * smooth(this.endT - 2.6, this.endT - 1, this.t)); if (this.fl > 0) { g.flash([1, 1, 1], this.fl); this.fl -= .05 * this.k60; }
    this.tails(g, B, .14, 1.8, lerp(.55, .2, clamp(B.n / 200)));
    for (let i = this.rings.length - 1; i >= this.k; i--) { const q = this.rings[i], e = this.in(.6, .03 * i), c = L.ramp.cy(q.c), a = q.a - A * 0; g.arc(0, 0, q.R * lerp(1.25, 1, e), 8 + q.f * 5, a + q.h, a + TAU - q.h, q.f > .02 ? mixL(c, [1, 1, 1], q.f * .5) : c, e, 0); }
    if (B.n < 150) for (let i = 0; i < B.n; i++) { g.shadow(B.gx(i, A), B.gy(i, A), B.r[i], .22); g.glow(B.gx(i, A), B.gy(i, A), B.r[i] * 4, L.ramp.cy(B.c[i]), lerp(.5, .1, B.n / 150)); }
    for (let i = 0; i < B.n; i++) g.ball(B.gx(i, A), B.gy(i, A), B.r[i] * (1 + B.b[i] * .15), B.n < 3 ? mixL(L.ramp.cy(B.c[i]), [1, 1, 1], .55) : L.ramp.cy(B.c[i])); this.fx.draw(g);
  }
};

/* ===== Crece: la bola engorda en cada rebote y deja un tubo de aros hasta llenar el círculo ===== */
SCENES.grow = class extends Scene {
  init() {
    const { R } = this; this.C = 502; this.cy = -30; this.rim = new Rim(this.C); this.r = R.r(15, 20) * this.tb; this.k = 1 + this.o('k', () => R.r(3.7, 4.4)) / 100; this.v = this.o('v', () => R.r(1150, 1300)); this.g = this.o('g', () => R.pick([0, 500, 900])); const a = R.r(TAU); this.x = Math.cos(a) * 120; this.y = Math.sin(a) * 120; const b = a + R.r(.9, 2.0) * R.sign(); this.vx = Math.cos(b) * this.v; this.vy = Math.sin(b) * this.v;
    this.h = R.n(); this.dh = R.r(.0010, .0022); this.st = []; this.hits = 0; this.mode = 0; this.ox = this.x; this.oy = this.y; this.ad = 0; this.line = this.o('line', () => R.r(3.2, 5)); this.fl = 0;
  }
  update(dt) {
    const { S, R } = this, H = 4; this.rim.step(dt); this.ox = this.x; this.oy = this.y; this.heat = clamp(this.r / this.C);
    if (this.mode === 0) for (let s = 0; s < H; s++) {
      const h = dt / H; this.vy += this.g * h; this.x += this.vx * h; this.y += this.vy * h; this.ad += Math.hypot(this.vx, this.vy) * h; const gap = 5 + this.r * .035; if (this.ad > gap) { this.ad = 0; this.h += this.dh * gap * .55; this.st.push(this.x, this.y, this.r, this.h); }
      const d = Math.hypot(this.x, this.y), lim = this.C - 5 - this.r;
      if (d > lim) {
        const nx = this.x / d, ny = this.y / d, v = this.vx * nx + this.vy * ny; this.x = nx * lim; this.y = ny * lim; if (v > 0) {
          this.vx -= 2 * v * nx; this.vy -= 2 * v * ny; const j = R.r(-.10, .10), a = this.vx; this.vx -= this.vy * j; this.vy += a * j; const q = this.v / Math.hypot(this.vx, this.vy); this.vx *= q; this.vy *= q;
          this.hits++; const c = this.L.ramp.cy(this.h); if (this.C - this.r > 90) S.next(.8, nx * .7); else S.step(Math.min(18, Math.floor((90 - (this.C - this.r)) / 6)), .75, nx * .5);
          this.r = Math.min(this.C - 5, this.r * this.k + .4); this.rim.hit(Math.atan2(ny, nx), 420); this.fx.wave(nx * this.C, ny * this.C, 6, 90, 8, c, .45); this.fx.burst(nx * (this.C - 8), ny * (this.C - 8), 7, 260, 5, c, .5);
          if (this.C - 5 - this.r < 3.5) { this.mode = 1; this.q = this.t; this.x = this.y = this.ox = this.oy = 0; this.r = this.C - 4; S.finale(); this.shake(40); this.fl = 1; this.fx.wave(0, 0, 480, 1200, 40, c, 1); this.finish(3.2); break; }
        }
      }
    }
    if (this.mode === 1 && this.t - this.q > 1 && !this.w) { this.w = 1; S.fx('whoosh', .5); }
  }
  render(g) {
    const { L } = this, A = g.a; this.cam(g, 0, -this.cy); const sq = this.mode ? easeIO((this.t - this.q - .95) / .95) : 0;
    g.to('paint'); for (let i = 0; i < this.st.length; i += 4) { const [x, y, r, h] = this.st.slice(i, i + 4); g.disc(x, y, r, L.hole, 1); g.ring(x, y, r - this.line / 2, this.line * (1 + r * .004), L.ramp.cy(h), 1); } this.st.length = 0; g.to('main');
    if (this.fl > 0) { g.flash([1, 1, 1], this.fl * .5); this.fl -= .05 * this.k60; }
    const e = this.in(.5); g.blit('paint', 1 - smooth(.0, .6, sq)); this.rim.draw(g, 0, 0, 10, L.ink, 1 - sq, L.ramp.cy(this.h), e);
    const x = lerp(this.ox, this.x, A), y = lerp(this.oy, this.y, A), c = L.ramp.cy(this.h), r = lerp(this.r, 20, sq); g.glow(x, y, r + 90, c, .35); g.disc(x, y, r * e, this.mode ? mixL(L.hole, c, smooth(0, .5, sq)) : L.hole, 1); g.ring(x, y, r - this.line * .8, this.line * 1.7 + r * .01, mixL(c, [1, 1, 1], .35), 1);
    if (this.mode && sq < 1) for (let i = 1; i < 9; i++) { const u = mod(i / 9 - (this.t - this.q) * .35, 1); g.ring(0, 0, r * u, 5, L.ramp.cy(this.h + u * .7), (1 - sq) * u); }
    this.fx.draw(g);
  }
};

/* ===== Hilos: cada rebote ancla un hilo a la bola; el dibujo se cierra perfecto ===== */
SCENES.threads = class extends Scene {
  init() {
    const { R } = this; this.C = 500; this.cy = -30; this.rim = new Rim(this.C - 0); const n = this.N = this.o('N', () => R.pick([71, 73, 79, 83, 89, 97])) | 1; this.M = this.o('M', () => R.pick([1, 1, 2, 3])); if (this.M > 1) this.N = Math.round(n / this.M) * 1 | 1; let k; const gcd = (a, b) => b ? gcd(b, a % b) : a; do { k = Math.round(this.N * R.r(.29, .47)); } while (gcd(k, this.N) !== 1); this.k = k;
    this.a0 = R.r(TAU); this.h0 = R.n(); const T = R.r(31, 35), q0 = R.r(.72, .85); let q = .97; for (let i = 0; i < 40; i++) { const s = q0 * (1 - Math.pow(q, this.N)) / (1 - q); q += (T - s) * .0002; q = clamp(q, .9, .9995); }
    this.ts = [0]; for (let i = 0; i < this.N; i++) this.ts.push(this.ts[i] + q0 * Math.pow(q, i)); this.i = 0; this.mode = 0; this.fl = 0; this.span = R.r(.7, 1.2);
  }
  at(j, m) { const a = this.a0 + j * this.k / this.N * TAU + m / this.M * TAU; return [Math.cos(a) * (this.C - 24), Math.sin(a) * (this.C - 24), a]; }
  update(dt) {
    this.rim.step(dt); const { S } = this; this.heat = this.i / this.N;
    if (!this.mode && this.t >= this.ts[this.i + 1]) { this.i++; for (let m = 0; m < this.M; m++) { const [x, y, a] = this.at(this.i, m), c = this.L.ramp.cy(this.h0 + this.i / this.N * this.span); this.rim.hit(a, 380); this.fx.wave(x, y, 6, 80, 7, c, .45); this.fx.burst(x, y, 5, 240, 4, c, .45); if (!m) S.next(.75, x / 500); else S.hit(.4 + .3 * m, .4, x / 500); } if (this.i >= this.N) { this.mode = 1; this.q = this.t; S.finale(); this.shake(26); this.fl = .4; this.fx.wave(0, 0, 100, 1200, 26, this.L.ink, 1); this.finish(3.4); } }
  }
  render(g) {
    const { L, N, M } = this, i = this.i, u = this.mode ? this.t - this.q : 0, sp = this.mode ? easeIO((u - .3) / 2.6) : 0, sh = this.mode ? 1 - easeIn((u - 2.1) / .75) : 1; this.cam(g, 0, -this.cy, 1, sp * 1.3); if (this.fl > 0) { g.flash([1, 1, 1], this.fl); this.fl -= .04 * this.k60; }
    this.rim.draw(g, 0, 0, 8, L.ink, sh, null, this.in(.5) * (this.mode ? lerp(.02, 1, sh) : 1)); const add = L.dark ? .75 : 0, al = L.dark ? .6 : .85;
    for (let m = 0; m < M; m++) {
      const p = this.at(i, m), q = this.at(i + 1, m), f = this.mode ? 0 : clamp((this.t - this.ts[i]) / (this.ts[i + 1] - this.ts[i])), x = lerp(p[0], q[0], f), y = lerp(p[1], q[1], f);
      for (let j = 0; j < i; j++) { const a = this.at(j, m), b = this.at(j + 1, m), c = L.ramp.cy(this.h0 + j / N * this.span + m * .13); g.line(a[0] * sh, a[1] * sh, b[0] * sh, b[1] * sh, this.mode ? 3.4 : 2.4, c, this.mode ? .9 : .4, add); }
      if (!this.mode) { if (f > 0) g.line(p[0], p[1], x, y, 2, L.ramp.cy(this.h0 + i / N * this.span + m * .13), .4, add); for (let j = 0; j <= i; j++) { const a = this.at(j, m), c = L.ramp.cy(this.h0 + j / N * this.span + m * .13); g.line(a[0], a[1], x, y, 3.2, c, al, add); } }
      for (let j = 0; j <= Math.min(i, N - 1); j++) { const a = this.at(j, m); g.disc(a[0] * sh, a[1] * sh, 6, L.ramp.cy(this.h0 + j / N * this.span + m * .13), 1); }
      if (!this.mode) { const c = mixL(L.ramp.cy(this.h0 + i / N * this.span + m * .13), [1, 1, 1], .4); g.glow(x, y, 90, c, .55); g.shadow(x, y, 23 * this.tb, .3); g.ball(x, y, 23 * this.tb * this.in(.4), c); }
    }
    if (this.mode) { const c = L.ramp.cy(this.h0); g.glow(0, 0, 200 * (1 - sh) + 20, c, .5 * (1 - sh)); g.ball(0, 0, 24 * this.tb * (1 - sh), c); }
    this.fx.draw(g);
  }
};

/* ===== Melodía: la bola rebota al ritmo por un túnel; al final se ve la figura completa ===== */
SCENES.melody = class extends Scene {
  init() {
    const { R } = this; this.fig = this.o('fig', () => R.pick(['heart', 'circle', 'star', 'spiral', 'flower'])); this.h0 = R.n(); const seed = R.i(1, 1e9); let sc = 2050, best; for (let i = 0; i < 7; i++) { best = this.build(new RNG(seed + i), sc); if (best.ok && Math.abs(best.T - 37) < 2.4) break; sc *= clamp(37 / Math.max(6, best.T), .5, 1.7); }
    this.S.libre = true; this.p = best.p; this.w = best.w; this.i = 0; this.x = this.p[0].x; this.y = this.p[0].y; this.cxm = this.x; this.cym = this.y; this.vxm = this.vym = 0; this.z = 1; this.mode = 0; this.hitT = new Float32Array(this.p.length).fill(-9);
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9; for (const q of this.p) { a = Math.min(a, q.x); c = Math.max(c, q.x); b = Math.min(b, q.y); d = Math.max(d, q.y); } this.bb = [(a + c) / 2, (b + d) / 2, Math.max((c - a + 260) / 1000, (d - b + 260) / 1500)];
  }
  guide(u) {
    const a = u * TAU, f = this.fig; let x, y;
    if (f === 'heart') { const t = a + PI; x = 16 * Math.sin(t) ** 3; y = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)); return [x / 16, y / 16]; }
    if (f === 'star') { const k = 10, q = mod(u * k + .5, k), i = Math.floor(q), t = q - i, P = j => { const r = j % 2 ? .5 : 1.08, b = j / k * TAU - PI / 2; return [Math.cos(b) * r, Math.sin(b) * r]; }, A = P(i), B = P(i + 1); return [lerp(A[0], B[0], t), lerp(A[1], B[1], t)]; }
    if (f === 'spiral') { const r = .16 + .95 * u, b = u * TAU * 2.35; return [Math.cos(b) * r, Math.sin(b) * r]; }
    if (f === 'flower') { const r = .74 + .30 * Math.cos(5 * a); return [Math.cos(a - PI / 2) * r, Math.sin(a - PI / 2) * r]; }
    return [Math.cos(a - PI / 2), Math.sin(a - PI / 2)];
  }
  build(R, sc) {
    const S = this.S, sg = S.song, G = []; for (let i = 0; i <= 900; i++) { const [x, y] = this.guide(i / 900 * .985); G.push([x * sc, y * sc]); }
    const bt = S.pulso ? S.pulso() : .5, V = 220 / bt, r = 17 * this.tb, lv = [[[4, 4, 4, 4], [6, 2, 4, 4], [4, 4, 2, 2, 4]], [[4, 2, 2, 4, 4], [3, 3, 2, 4, 4], [2, 2, 4, 2, 2, 4]], [[2, 2, 2, 2, 4, 2, 2], [3, 1, 2, 2, 3, 1, 2, 2], [2, 2, 2, 2, 2, 2, 2, 2]], [[2, 1, 1, 2, 2, 2, 1, 1, 2, 2], [1, 1, 2, 1, 1, 2, 1, 1, 2, 2, 2]], [[1, 1, 1, 1, 2, 1, 1, 1, 1, 1, 1, 2, 2], [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1]]];
    let x = G[0][0], y = G[0][1], gi = 0, dx = Math.sign(G[8][0] - x) || 1, dy = Math.sign(G[8][1] - y) || 1, t = 0; const p = [{ x, y, t: 0, dx, dy, k: 0 }], w = []; let bar = [], g = 0;
    const clear = (x0, y0, x1, y1, n0) => { const L = Math.hypot(x1 - x0, y1 - y0), m = Math.ceil(L / 9); for (let s = 1; s <= m; s++) { const qx = lerp(x0, x1, s / m), qy = lerp(y0, y1, s / m); for (let i = Math.max(0, w.length - 60); i < n0; i++) { const o = w[i]; if (Math.abs(qx - o.x) < o.w / 2 + r - 1 && Math.abs(qy - o.y) < o.h / 2 + r - 1) return false; } } return true; };
    while (gi < 892 && p.length < 900) {
      if (!bar.length) { const u = gi / 900; bar = R.pick(lv[Math.min(4, Math.floor(u * 5.2))]).slice(); } const b0 = bar.shift(), nn = p.length, d = sg ? (nn < 2 ? .5 : S.dur(nn - 2)) : b0 * bt / 4, nx = x + dx * V * d, ny = y + dy * V * d;
      let bd = 1e9, bi = gi; for (let i = gi; i < Math.min(900, gi + 120); i++) { const q = Math.hypot(G[i][0] - nx, G[i][1] - ny); if (q < bd) { bd = q; bi = i; } } gi = Math.max(gi, bi); let ta = gi, acc = 0; while (ta < 900 && acc < 240) { acc += Math.hypot(G[ta + 1][0] - G[ta][0], G[ta + 1][1] - G[ta][1]); ta++; }
      t += d; const nd = sg ? S.dur(nn - 1) : (bar[0] || 2) * bt / 4, tx = G[ta][0], ty = G[ta][1], o = [[-dx, dy], [dx, -dy]].map(([a, b]) => { const qx = nx + a * V * nd, qy = ny + b * V * nd; return { a, b, qx, qy, c: Math.hypot(tx - qx, ty - qy) + R.r(24) }; }).sort((m, n) => m.c - n.c); let pk = null; for (const c of o) if (clear(nx, ny, c.qx, c.qy, w.length)) { pk = c; break; } if (!pk) { pk = o[0]; g++; }
      const hz = pk.b !== dy; w.push(hz ? { x: nx, y: ny + dy * (r + 6), w: 62, h: 12, hz, nx: 0, ny: dy } : { x: nx + dx * (r + 6), y: ny, w: 12, h: 62, hz, nx: dx, ny: 0 }); dx = pk.a; dy = pk.b; x = nx; y = ny; p.push({ x, y, t, dx, dy });
    }
    return { p, w, T: t, ok: g < 4 };
  }
  update(dt) {
    const { S, p } = this, L = p.length - 1; this.heat = this.i / L; this.ox = this.x; this.oy = this.y;
    while (!this.mode && this.t >= p[this.i + 1].t) {
      this.i++; const q = this.w[this.i - 1], a = p[this.i], c = this.L.ramp.cy(this.h0 + this.i / L); this.hitT[this.i - 1] = this.t; const dn = p[this.i].t - p[this.i - 1].t; S.next(dn > .2 ? .95 : .7, q.nx * .5); if (dn > .3) S.hit(.05, .5, -q.nx * .4); this.fx.wave(a.x + q.nx * 20, a.y + q.ny * 20, 6, 74, 7, c, .4); this.fx.burst(a.x + q.nx * 18, a.y + q.ny * 18, 5, 230, 4.5, c, .45);
      if (this.i >= L) { this.mode = 1; this.q = this.t; S.finale(); this.shake(30); this.fl = .4; this.finish(4.2); }
    }
    if (!this.mode) { const a = p[this.i], k = this.t - a.t; this.x = a.x + a.dx * 440 * k; this.y = a.y + a.dy * 440 * k; }
    const f = this.mode ? easeIO((this.t - this.q - .15) / 1.7) : 0, tx = this.x + (this.mode ? 0 : p[this.i].dx * 40), ty = this.y + (this.mode ? 0 : p[this.i].dy * 60); this.vxm += ((tx - this.cxm) * 16 - this.vxm * 8) * dt; this.vym += ((ty - this.cym) * 16 - this.vym * 8) * dt; this.cxm += this.vxm * dt; this.cym += this.vym * dt; this.f = f; this.z += (lerp(1.12, .86, this.heat) - this.z) * dt * .8;
  }
  render(g) {
    const { L, p } = this, n = p.length - 1, f = this.f || 0, Z = Math.exp(lerp(Math.log(this.z), -Math.log(this.bb[2]), f)), cx = lerp(this.cxm, this.bb[0], f), cy = lerp(this.cym, this.bb[1], f); if (this.fl > 0) { g.flash([1, 1, 1], this.fl); this.fl -= .05 * this.k60; } this.cam(g, cx, cy, Z);
    const vw = 640 / Z, vh = g.vh * .56 / Z, far = f > .02, i0 = far ? 0 : Math.max(0, this.i - 60), i1 = far ? n : Math.min(n, this.i + 34), cv = L.dark ? mixL(L.bg0, L.ink, .045) : L.light ? [1, 1, 1] : mixL(L.bg0, L.bg1, 1.35), tun = (w, c, a) => { g.rb(); for (let i = i0; i <= i1; i++) g.rp(p[i].x, p[i].y, w, c, a); g.re(); for (let i = i0; i <= i1; i++) if (Math.abs(p[i].x - cx) < vw && Math.abs(p[i].y - cy) < vh) g.disc(p[i].x, p[i].y, w / 2, c, a); };
    tun(108, L.dark ? mixL(L.bg0, L.ink, .20) : mixL(L.bg1, L.ink, .16), 1); tun(102, cv, 1);
    // rastro ya recorrido
    const X = lerp(this.ox ?? this.x, this.x, g.a), Y = lerp(this.oy ?? this.y, this.y, g.a), last = this.mode ? n : this.i; g.rb(); for (let i = i0; i <= last; i++) g.rp(p[i].x, p[i].y, lerp(5, 30, f), L.ramp.cy(this.h0 + i / n), far ? .95 : lerp(.12, .75, clamp((i - last + 40) / 40))); if (!this.mode) g.rp(X, Y, 5, L.ramp.cy(this.h0 + last / n), .8); g.re();
    for (let i = i0; i < i1; i++) { const q = this.w[i]; if (Math.abs(q.x - cx) > vw || Math.abs(q.y - cy) > vh) continue; const u = this.t - this.hitT[i], c = L.ramp.cy(this.h0 + (i + 1) / n), on = u < 90 && this.hitT[i] >= 0, b = on ? Math.exp(-u * 6) : 0, d = on ? 12 * Math.exp(-u * 9) * Math.cos(u * 26) : 0, x = q.x + q.nx * d, y = q.y + q.ny * d; if (b > .03) g.glow(x, y, 110, c, b * .6); g.box(x, y, q.w * (1 + b * .2), q.h * (1 + b * .2), 0, 6, on ? mixL(c, [1, 1, 1], b * .7) : mixL(cv, L.ink, .30), 1); }
    const c = L.ramp.cy(this.h0 + this.i / n); if (!far || f < .9) { g.glow(X, Y, 80, c, .5 * (1 - f)); g.ball(X, Y, 17 * this.tb * this.in(.4) * (1 + f), mixL(c, [1, 1, 1], .35)); } this.fx.draw(g);
  }
};
