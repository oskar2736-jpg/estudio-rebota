/* scenes2.js: cosas que se juntan, se rompen y se amontonan. */
'use strict';

/* ===== Fusión: dos iguales se unen en una mayor hasta quedar una gigante ===== */
SCENES.merge = class extends Scene {
  init() {
    const { R } = this; this.B = new Balls(260); this.X = 480; this.F = 690; this.top = -640; this.h0 = R.r(.9); this.rs = this.o('rs', () => R.r(22, 25)) * this.tb; this.K = 10; this.next = .1; this.drop = 0; this.nD = this.o('nD', () => R.i(190, 215)); this.mode = 0; this.c0 = R.i(0, 9); this.g = 1900; this.fl = 0; this.sway = R.r(.7, 1.3); this.ph = R.r(TAU);
  }
  rad(k) { return this.rs * Math.pow(1.4, k); }
  col(k) { return this.L.cat(k + this.c0); }
  update(dt) {
    const { B, S, R, X, F } = this, H = 5, h = dt / H; B.save(); this.heat = clamp(this.drop / this.nD); const t = this.t;
    if (this.mode === 0 && t > this.next && this.drop < this.nD) { const u = this.drop / this.nD; this.drop++; this.next = t + lerp(.26, .095, Math.pow(u, .6)); const k = Math.min(5, Math.floor(Math.abs(R.g()) * lerp(.7, 2.3, u))), x = Math.sin(t * this.sway + this.ph) * (X - 130) * .9 + R.r(-60, 60); const i = B.add(clamp(x, -X + 110, X - 110), -1020, R.r(-40, 40), 500, 4, k); B.a[i] = 0; }
    const n0 = B.n; for (let i = 0; i < n0; i++) { const w = this.rad(B.c[i]); B.r[i] += (w - B.r[i]) * Math.min(1, dt * 16); if (B.b[i] > 0) B.b[i] -= dt * 3.2; B.a[i] += dt; }
    const pull = this.mode ? 5200 : lerp(260, 900, this.heat);
    for (let s = 0; s < H; s++) {
      B.move(h, this.g, .35);
      // los iguales se atraen un poco: así siempre avanza
      for (let i = 0; i < B.n; i++) for (let j = i + 1; j < B.n; j++) if (B.c[i] === B.c[j]) { const dx = B.x[j] - B.x[i], dy = B.y[j] - B.y[i], d = Math.hypot(dx, dy) || 1, q = B.r[i] + B.r[j]; if (d < q * 3.2 + (this.mode ? 900 : 0)) { const f = pull * h / d; B.vx[i] += dx * f; B.vy[i] += dy * f * .5; B.vx[j] -= dx * f; B.vy[j] -= dy * f * .5; } }
      let hit = null; B.collide(.22, .9, null); if (!hit) for (let i = 0; i < B.n && !hit; i++) for (let j = i + 1; j < B.n; j++) if (B.c[i] === B.c[j] && B.a[i] > .09 && B.a[j] > .09) { const q = B.r[i] + B.r[j] + 3; if ((B.x[i] - B.x[j]) ** 2 + (B.y[i] - B.y[j]) ** 2 < q * q) { hit = [i, j]; break; } }
      if (hit) this.join(hit[0], hit[1]);
      for (let i = 0; i < B.n; i++) { const r = B.r[i]; if (B.x[i] < -X + r) { B.x[i] = -X + r; B.vx[i] = Math.abs(B.vx[i]) * .3; } if (B.x[i] > X - r) { B.x[i] = X - r; B.vx[i] = -Math.abs(B.vx[i]) * .3; } if (B.y[i] > F - r) { if (B.vy[i] > 260 && B.a[i] < 5) S.fx('thud', clamp(B.vy[i] / 3000) * .5, B.x[i] / 500, clamp(60 / r, .6, 1.6)); B.y[i] = F - r; B.vy[i] = -Math.abs(B.vy[i]) * .18; B.vx[i] *= 1 - 3 * h; } }
    }
    if (this.mode === 0 && this.drop >= this.nD && t > this.next + .7) { this.mode = 1; this.q = t; S.fx('riser', .55); }
    if (this.mode === 1) {                               // final: la mayor absorbe todo
      const u = t - this.q; if (u > .7) { let b = 0; for (let i = 1; i < B.n; i++) if (B.r[i] > B.r[b]) b = i; for (let i = B.n - 1; i >= 0; i--) if (i !== b) { const dx = B.x[b] - B.x[i], dy = B.y[b] - B.y[i], d = Math.hypot(dx, dy); B.vx[i] += dx / d * 5200 * dt; B.vy[i] += (dy / d * 5200 - this.g) * dt; if (d < B.r[b] + B.r[i] + 6 && t > (this.eat || 0)) { this.eat = t + lerp(.09, .03, clamp(u / 4)); const A = B.r[b] ** 2 + B.r[i] ** 2; this.big = Math.sqrt(A); this.fx.burst(B.x[i], B.y[i], 10, 420, 7, this.col(B.c[i]), .6); B.b[b] = 1; S.step(this.es = (this.es || 0) + 1, .7, B.x[i] / 500); S.fx('bloop', .4, 0, .7); B.c[b] = B.c[b] + .001; const id = B.c[b]; this.bc = this.bc ?? Math.round(id); B.del(i); if (b === B.n) b = i; break; } }
        if (this.big) { let b = 0; for (let i = 1; i < B.n; i++) if (B.r[i] > B.r[b]) b = i; this.bigR = lerp(this.bigR || B.r[b], Math.min(this.big, 470), .06); B.r[b] = this.bigR; }
      }
      if (B.n === 1 || u > 7) { this.mode = 2; this.q = t; this.x0 = B.x[0]; this.y0 = B.y[0]; }
    }
    if (this.mode === 2) { const u = t - this.q, e = easeIO(u / .8); B.vx[0] = B.vy[0] = 0; B.x[0] = lerp(this.x0, 0, e); B.y[0] = lerp(this.y0, -20, e); this.bigR = B.r[0] = lerp(this.bigR || B.r[0], 470 + Math.sin(u * 60) * 6 * u, .08); this.sh = Math.max(this.sh, 9 * u); if (u > 1.25) { this.mode = 3; this.q = t; S.finale(); S.fx('shatter', .6); this.shake(48); this.fl = .5; const n = 300; for (let i = 0; i < n; i++) { const a = R.r(TAU), r = Math.sqrt(R.n()) * 440, v = R.r(200, 1300); const o = this.fx.add(0, Math.cos(a) * r, -20 + Math.sin(a) * r, Math.cos(a) * v, Math.sin(a) * v - 300, R.r(7, 26), 0, 0, 0, this.col(R.i(0, 9)), R.r(1.4, 2.4), 1300, .5); } this.fx.wave(0, -20, 400, 1300, 36, this.L.ink, .9); B.n = 0; this.finish(2.5); } }
  }
  join(i, j) {
    const { B, S } = this, k = B.c[i], x = (B.x[i] + B.x[j]) / 2, y = (B.y[i] + B.y[j]) / 2, r = this.rad(k + 1); if (k >= this.K) return; const c = this.col(k + 1);
    B.c[i] = k + 1; B.x[i] = x; B.y[i] = y; B.vx[i] = (B.vx[i] + B.vx[j]) / 2; B.vy[i] = (B.vy[i] + B.vy[j]) / 2 - 60; B.b[i] = 1; B.a[i] = 0; B.del(j); S.hit(1 - k / 9, .5 + k * .05, x / 500); if (k > 1) S.fx('bloop', .22 + k * .05, x / 500, 1.5 / Math.pow(1.13, k)); this.fx.wave(x, y, r * .8, r * 1.75, 7 + k, c, .42); this.fx.burst(x, y, 5 + k * 3, 240 + k * 80, 5 + k * .8, c, .6); if (k > 5) this.shake(k * 3);
  }
  render(g) {
    const { B, L, X, F, top } = this, A = g.a, e = this.in(.6), o = this.mode >= 2 ? clamp(1 - (this.t - (this.mode === 2 ? this.q : this.q - 9)) * 3) : 1; this.cam(g, 0, 0, 1); if (this.fl > 0) { g.flash([1, 1, 1], this.fl); this.fl -= .04 * this.k60; }
    if (o > 0) { g.box(0, (top + F) / 2, X * 2 + 10, (F - top) + 8, 0, 30, L.pane, L.paneA * e * o); g.rb(); const r = 34; g.rp(-X - 6, lerp(F, top, e), 10, L.ink, o); g.rp(-X - 6, F - r, 10, L.ink, o); for (let i = 0; i <= 8; i++) { const a = PI - i / 8 * PI / 2; g.rp(-X - 6 + r + Math.cos(a) * r, F + 6 - r + Math.sin(a) * r, 10, L.ink, o); } for (let i = 0; i <= 8; i++) { const a = PI / 2 - i / 8 * PI / 2; g.rp(X + 6 - r + Math.cos(a) * r, F + 6 - r + Math.sin(a) * r, 10, L.ink, o); } g.rp(X + 6, lerp(F, top, e), 10, L.ink, o); g.re(); }
    for (let i = 0; i < B.n; i++) { const x = B.gx(i, A), y = B.gy(i, A), r = B.r[i], c = this.col(Math.round(B.c[i])), b = Math.max(0, B.b[i]); g.shadow(x, y, r, .22); g.glow(x, y, r * 1.9, c, .16 + b * .25); g.ball(x, y, r * (1 + Math.sin(b * PI * 2) * .06 * b), mixL(c, [1, 1, 1], b * .4)); }
    this.fx.draw(g);
  }
};

/* ===== Torre: la bola atraviesa discos de cristal; en cada bote rompe más ===== */
SCENES.tower = class extends Scene {
  init() {
    const { R } = this; const pat = (l => l[this.o('pat', () => R.i(0, 2))])([[1, 1, 1, 1, 2, 2, 2, 3, 3, 5, 5, 8, 8, 13, 13, 21, 34, 55], [1, 1, 1, 2, 2, 2, 3, 3, 4, 4, 6, 6, 10, 10, 16, 26, 42, 60], [1, 1, 1, 1, 2, 2, 2, 2, 4, 4, 4, 8, 8, 16, 16, 32, 64]]); this.pat = pat; this.N = pat.reduce((a, b) => a + b, 0); this.sp = 46; this.i = 0; this.b = 0; this.need = pat[0]; this.r = 40 * this.tb; this.y = -620; this.vy = 0; this.g = 2050; this.h0 = R.n(); this.span = R.r(1.2, 2.2); this.cy = -200; this.rx = R.r(330, 400); this.ry = this.rx * .24; this.z = 1; this.sq = 0; this.fl = 0; this.pc = []; this.seg = this.o('seg', () => R.pick([0, 0, 3, 5, 8])); this.mode = 0; this.tw = R.r(.02, .10) * R.sign(); this.lastS = 0; this.py = this.y;
  }
  py0(i) { return i * this.sp; }
  update(dt) {
    const { S, R } = this, H = 6, h = dt / H; this.py = this.y; this.heat = this.i / this.N; this.sq *= Math.exp(-dt * 9);
    if (this.mode) this.y += this.vy * dt; else for (let s = 0; s < H; s++) {
      this.vy += this.g * h; this.y += this.vy * h; const top = this.py0(this.i) - this.r + 6;
      if (this.vy > 0 && this.y > top) {
        if (this.need > 0) { this.smash(this.i); this.i++; this.need--; if (this.i >= this.N) { this.mode = 1; this.q = this.t; this.shake(60); this.fl = .5; S.finale(); const y = this.py0(this.N) + 40; this.fy = y; this.fx.wave(0, y, 60, 1300, 40, this.L.ink, 1.1); this.fx.burst(0, y, 170, 2100, 15, i => this.L.ramp.cy(this.h0 + i / 90), 2.1, 1100, 1.5); this.finish(2.6); break; } if (this.need > 0) { this.vy *= .995; continue; } }
        // golpe seco: rebota y la siguiente rotura será mayor
        this.b++; this.need = this.pat[this.b] || this.N; const u = this.b / this.pat.length, hh = lerp(230, 640, u); this.y = this.py0(this.i) - this.r + 6; this.vy = -Math.sqrt(2 * this.g * hh); this.sq = 1; S.fx('thud', .8, 0, lerp(1.2, .7, u)); S.hit(.1, .8); this.shake(8 + 10 * u); this.fx.wave(0, this.y + this.r, 40, 330, 9, this.L.ink, .5); this.wob = this.t;
      }
    }
    const lead = clamp(this.vy * .05, -40, 260), ty = (this.mode ? this.fy - 120 : this.y) + 190 + lead; this.cy += (ty - this.cy) * (1 - Math.exp(-dt * (this.vy > 1600 ? 14 : 7))); this.z += (lerp(1, .82, clamp(Math.abs(this.vy) / 4200)) - this.z) * dt * 4;
    for (let i = this.pc.length - 1; i >= 0; i--) { const p = this.pc[i]; p.t += dt; if (p.t > p.l) { this.pc[i] = this.pc[this.pc.length - 1]; this.pc.pop(); continue; } p.vy += 1500 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.a += p.va * dt; }
  }
  smash(i) {
    const { R, S } = this, y = this.py0(i), c = this.L.ramp.cy(this.h0 + i / this.N * this.span), n = this.need > 24 ? 7 : 11, a0 = R.r(TAU), v = clamp(this.vy / 2600, .3, 1.8); for (let k = 0; k < n; k++) { const a = a0 + (k + .5) / n * TAU, d = this.rx * .62; this.pc.push({ x: Math.cos(a) * d, y: y + Math.sin(a) * d * .24, vx: Math.cos(a) * R.r(260, 760) * v, vy: Math.sin(a) * 160 - R.r(80, 520) * v, a: R.r(TAU), va: R.r(-9, 9), s: this.rx * R.r(.22, .40), c, t: 0, l: R.r(.7, 1.15), w: R.r(.35, .8) }); }
    if (this.pc.length > 700) this.pc.splice(0, this.pc.length - 700); if (this.t - this.lastS > .045) { this.lastS = this.t; S.fx('shatter', clamp(.28 + v * .16), R.r(-.4, .4), .9 + .5 * (i / this.N)); } S.step(mod(i, 22), .75, Math.sin(i * .9) * .5); this.shake(5 + v * 5); this.fx.burst(0, y - 6, 4, 700, 6, c, .5);
  }
  plate(g, x, y, rx, ry, c, i, hl) {                    // disco con canto y brillo
    const L = this.L, n = 40, th = 15, xs = this.xs || (this.xs = new Float32Array(90)), ys = this.ys || (this.ys = new Float32Array(90)), dk = mixL(c, L.bg1, L.light ? .10 : .42);
    for (let k = 0; k <= n / 2; k++) { const a = k / (n / 2) * PI; xs[k] = x + Math.cos(a) * rx; ys[k] = y + Math.sin(a) * ry + th; } for (let k = 0; k <= n / 2; k++) { const a = PI - k / (n / 2) * PI; xs[n / 2 + 1 + k] = x + Math.cos(a) * rx; ys[n / 2 + 1 + k] = y + Math.sin(a) * ry; }
    g.poly(xs, ys, n + 2, dk, 1, mixL(dk, [0, 0, 0], .12), x, y + ry * .9, true); for (let k = 0; k < n; k++) { const a = k / n * TAU; xs[k] = x + Math.cos(a) * rx; ys[k] = y + Math.sin(a) * ry; } g.poly(xs, ys, n, mixL(c, [1, 1, 1], .10 + hl), 1, mixL(c, [1, 1, 1], hl), x, y, true);
    if (this.seg) for (let k = 0; k < this.seg; k++) { const a = k / this.seg * TAU + i * this.tw + this.t * .15; g.line(x, y, x + Math.cos(a) * rx, y + Math.sin(a) * ry, 4, dk, .8); }
    g.rb(); for (let k = 0; k <= 14; k++) { const a = PI * (1.12 + k / 14 * .5); g.rp(x + Math.cos(a) * rx * .93, y + Math.sin(a) * ry * .9, 4, [1, 1, 1], .55 * Math.sin(k / 14 * PI)); } g.re();
  }
  render(g) {
    const { L, N } = this, A = g.a, Z = this.z; this.cam(g, 0, this.cy, Z); if (this.fl > 0) { g.flash([1, 1, 1], this.fl); this.fl -= .04 * this.k60; }
    const vh = g.vh * .56 / Z, lo = Math.min(N - 1, Math.ceil((this.cy + vh) / this.sp) + 1), sh = (this.t - (this.wob || -9)), wb = Math.exp(-sh * 6) * Math.sin(sh * 40) * 7;
    for (let i = lo; i >= this.i; i--) { const y = this.py0(i), d = i - this.i, u = clamp(1 - (this.t * 2.2 - (i % 24) * .03)), c = L.ramp.cy(this.h0 + i / N * this.span), f = smooth(this.cy + vh * 1.05, this.cy + vh * .55, y); this.plate(g, 0, y + wb * Math.exp(-d * .35) + u * u * 500, this.rx, this.ry, mixL(L.bg1, c, lerp(.55, 1, f)), i, d === 0 ? .18 : 0); }
    for (const p of this.pc) { const q = p.t / p.l, s = p.s * (1 - q * .35), co = Math.cos(p.a), si = Math.sin(p.a), w = p.w; g.tria(p.x + co * s, p.y + si * s * .7, p.x - si * s * w - co * s * .4, p.y + co * s * w * .7, p.x + si * s * w * .8 - co * s * .3, p.y - co * s * w * .6, mixL(p.c, [1, 1, 1], .18), (1 - q * q) * .92); }
    { const y = lerp(this.py, this.y, A), st = clamp(Math.abs(this.vy) / 5200, 0, .28), sy = 1 + st - this.sq * .22, c = mixL(L.ramp.cy(this.h0 + this.i / N * this.span + .5), [1, 1, 1], L.light ? 0 : .55); if (this.vy > 700) for (let k = 1; k < 9; k++) g.disc(0, y - k * this.vy * .011, this.r * (1 - k * .08), c, .16 * (1 - k / 9), L.dark ? .6 : 0); g.glow(0, y, 150, c, .5); g.shadow(0, y + 20, this.r, .3); g.ball(0, y + this.sq * 8, this.r * sy, c); }
    this.fx.draw(g);
  }
};

/* ===== Red: caen bolas sobre una cuerda elástica que cede... hasta partirse ===== */
SCENES.net = class extends Scene {
  init() {
    const { R } = this; this.N = 46; this.B = new Balls(420); this.r = this.o('r', () => R.r(17, 21)) * this.tb; const n = this.N; this.X = new Float32Array(n + 1); this.Y = new Float32Array(n + 1); this.PX = new Float32Array(n + 1); this.PY = new Float32Array(n + 1); this.y0 = -250; for (let i = 0; i <= n; i++) { this.X[i] = this.PX[i] = lerp(-500, 500, i / n); this.Y[i] = this.PY[i] = this.y0; }
    this.L0 = 1000 / n; this.next = .15; this.cnt = 0; this.max = this.o('max', () => Math.min(400, Math.round(R.i(250, 310) / this.tb))); this.h0 = R.n(); this.mode = 0; this.g = 1700; this.ten = 0; this.fl = 0; this.hue = R.r(.3, 1); this.sway = R.r(1, 2.2); this.br = -1;
  }
  update(dt) {
    const { B, S, R, X, Y, PX, PY, N } = this, H = 5, h = dt / H, t = this.t; B.save(); this.heat = this.cnt / this.max;
    while (this.mode === 0 && this.cnt < this.max && this.cnt < 1 + this.max * Math.pow(t / 31, 2.1)) { const u = this.cnt / this.max; this.next = t; const big = R.chance(.06 + .1 * u) ? R.r(1.5, 2.1) : R.r(.85, 1.15); B.add(Math.sin(t * this.sway) * lerp(60, 230, u) + R.r(-40, 40), -1010 - R.r(40), R.r(-60, 60), 700, this.r * big, this.h0 + this.cnt / this.max * this.hue + R.r(.09)); this.cnt++; }
    for (let s = 0; s < H; s++) {
      B.move(h, this.g, .05); B.collide(.25, .9);
      for (let i = 1; i < N; i++) { const vx = (X[i] - PX[i]) * .9985, vy = (Y[i] - PY[i]) * .9985; PX[i] = X[i]; PY[i] = Y[i]; X[i] += vx; Y[i] += vy + 500 * h * h; } if (this.mode) for (const e of [0, N]) { }
      for (let it = 0; it < 7; it++) {
        for (let i = 0; i < N; i++) { if (i === this.br) continue; const dx = X[i + 1] - X[i], dy = Y[i + 1] - Y[i], d = Math.hypot(dx, dy) || 1, L = this.L0 * (this.mode === 1 ? .8 : 1.0); if (d < L) continue; const k = (d - L) / d * .5 * (this.mode === 1 ? .9 : .17), wa = i === 0 ? 0 : 1, wb = i + 1 === N ? 0 : 1, q = 2 / (wa + wb || 1); X[i] += dx * k * wa * q; Y[i] += dy * k * wa * q; X[i + 1] -= dx * k * wb * q; Y[i + 1] -= dy * k * wb * q; }
        if (it % 2 === 0) for (let j = 0; j < B.n; j++) {
          const bx = B.x[j], by = B.y[j], r = B.r[j] + 5; if (by > 900) continue; for (let i = 0; i < N; i++) {
            if (i === this.br) continue; const ax = X[i], ay = Y[i], ex = X[i + 1] - ax, ey = Y[i + 1] - ay; if (bx < Math.min(ax, ax + ex) - r || bx > Math.max(ax, ax + ex) + r) continue; const q = clamp(((bx - ax) * ex + (by - ay) * ey) / (ex * ex + ey * ey)), cx = ax + ex * q, cy = ay + ey * q; let dx = bx - cx, dy = by - cy, d = Math.hypot(dx, dy); if (d >= r || d < 1e-4) continue; if (dy > 0 && this.mode < 1) { dx = -dx; dy = -dy; d = -d; } const nx = dx / Math.abs(d), ny = dy / Math.abs(d), p = r - d, ma = Math.min(4, (B.r[j] / 19) ** 2), wB = .55 / ma, wR = .85;
            B.x[j] += nx * p * wB / (wB + wR); B.y[j] += ny * p * wB / (wB + wR); const f = p * wR / (wB + wR); if (i > 0) { X[i] -= nx * f * (1 - q); Y[i] -= ny * f * (1 - q); } if (i + 1 < N) { X[i + 1] -= nx * f * q; Y[i + 1] -= ny * f * q; }
            const rvy = (cy - lerp(PY[i], PY[i + 1], q)) / h, vn = B.vx[j] * nx + (B.vy[j] - clamp(rvy, -900, 900)) * ny; if (vn < 0) { B.vx[j] -= nx * vn * 1.05; B.vy[j] -= ny * vn * 1.05; if (vn < -170 && B.a[j] <= 0) { B.a[j] = .25; S.hit(clamp(.9 - (by + 300) / 1100) * .8 + R.r(.2), clamp(-vn / 1200, .25, .85), bx / 500); B.b[j] = 1; } }
          }
        }
      }
    }
    for (let j = B.n - 1; j >= 0; j--) { if (B.a[j] > 0) B.a[j] -= dt; if (B.b[j] > 0) B.b[j] -= dt * 4; if (B.x[j] < -515 + B.r[j]) { B.x[j] = -515 + B.r[j]; B.vx[j] = Math.abs(B.vx[j]) * .4; } if (B.x[j] > 515 - B.r[j]) { B.x[j] = 515 - B.r[j]; B.vx[j] = -Math.abs(B.vx[j]) * .4; } if (B.y[j] > 1150) B.del(j); }
    let len = 0; for (let i = 0; i < N; i++) if (i !== this.br) len += Math.hypot(X[i + 1] - X[i], Y[i + 1] - Y[i]); this.ten = lerp(this.ten, clamp((len / 1000 - 1) / .95), .05); const low = Math.max(...Y);
    if (this.mode === 0 && (this.cnt >= this.max && t > this.next + .5 || low > 620)) { this.mode = .5; this.q = t; S.fx('riser', .8); }
    if (this.mode === .5) { const u = t - this.q; this.sh = Math.max(this.sh, 11 * u); if (u > 1.5) { let k = 0; for (let i = 0; i <= N; i++) if (Y[i] > Y[k]) k = i; this.br = clamp(k, 3, N - 4); this.mode = 1; this.q = t; S.fx('snap', 1); S.finale(.9); this.shake(50); this.fl = .35; this.fx.burst(X[k], Y[k], 40, 1100, 8, this.L.ink, .9, 900); this.slow = 1; this.finish(3.1); } }
  }
  render(g) {
    const { B, L, X, Y, N } = this, A = g.a, e = this.in(.6); this.cam(g); if (this.fl > 0) { g.flash([1, 1, 1], this.fl); this.fl -= .04 * this.k60; } const hot = L.ramp.cy(this.h0 + this.hue), rc = mixL(L.ink, hot, smooth(.1, .9, this.ten)), w = lerp(12, 6, this.ten);
    for (let j = 0; j < B.n; j++) { const x = B.gx(j, A), y = B.gy(j, A), c = L.ramp.cy(B.c[j]); g.shadow(x, y, B.r[j], .18); if (B.n < 120) g.glow(x, y, B.r[j] * 3, c, .18); g.ball(x, y, B.r[j], B.b[j] > .05 ? mixL(c, [1, 1, 1], B.b[j] * .4) : c); }
    if (this.ten > .2) { const o = this.br < 0 ? 1 : 0; for (let i = 2; i < N - 1; i += 4) g.glow(X[i], Y[i], 70 + 60 * this.ten, hot, .22 * this.ten * o); }
    const rope = (a, b) => { g.rb(); for (let i = a; i <= b; i++) { const i0 = Math.max(a, i - 1), i2 = Math.min(b, i + 1); g.rp((X[i0] + 2 * X[i] + X[i2]) / 4 * e, lerp(this.y0, (Y[i0] + 2 * Y[i] + Y[i2]) / 4, 1), w, rc, 1); } g.re(); }; if (this.br < 0) rope(0, N); else { rope(0, this.br); rope(this.br + 1, N); }
    for (const s of [-1, 1]) { g.glow(s * 500, this.y0, 80, L.ink, .3); g.disc(s * 500, this.y0, 21 * e, L.ink); g.disc(s * 500, this.y0, 10 * e, L.hole); } this.fx.draw(g);
  }
};

/* ===== Dominó: espiral que cae cada vez más deprisa y enseña su color ===== */
SCENES.domino = class extends Scene {
  init() {
    const { R } = this; this.form = this.o('form', () => R.pick(['spiral', 'double', 'snake', 'rings'])); this.h0 = R.n(); this.P = []; const sp = 34, P = this.P;
    const walk = (f, n, at, st = 0) => { let u = 0, [x, y] = f(0), i = 0; const l = []; while (u < 1 && l.length < 900) { let v = u, d = 0, nx = x, ny = y; while (d < sp && v < 1) { v += 1 / n; [nx, ny] = f(v); d = Math.hypot(nx - x, ny - y); } if (v >= 1) break; const q = Math.hypot(nx - x, ny - y); l.push({ x, y, ux: (nx - x) / q, uy: (ny - y) / q, i: st + i++ }); u = v; x = nx; y = ny; } return l; };
    const T = R.r(2.6, 3.1) * 1, dir = R.sign();
    if (this.form === 'spiral') { const k = 5.4; P.push(...walk(u => { const r = lerp(480, 58, Math.sqrt(1 - (1 - u) * 1) * 0 + u), a = dir * TAU * k * (u - .10 * u * u) + 1; return [Math.cos(a) * r, Math.sin(a) * r * 1.0]; }, 30000)); }
    else if (this.form === 'double') { const k = 2.9; for (const s of [0, 1]) P.push(...walk(u => { const r = lerp(480, 70, u), a = dir * TAU * k * u + s * PI; return [Math.cos(a) * r, Math.sin(a) * r]; }, 24000)); }
    else if (this.form === 'snake') { const rows = 8, Wd = 520, G = 122; P.push(...walk(u => { const q = u * rows, r = Math.min(rows - 1, Math.floor(q)), f = q - r, s = r % 2 ? -1 : 1, st = .76; let x, y = (r - (rows - 1) / 2) * G; if (f < st || r === rows - 1) x = s * lerp(-Wd, Wd, Math.min(1, f / (r === rows - 1 ? 1 : st))); else { const b = (f - st) / (1 - st) * PI; x = s * (Wd + Math.sin(b) * G / 2); y += G / 2 - Math.cos(b) * G / 2; } return [y, x * dir]; }, 30000)); }
    else { const rs = [70, 160, 250, 340, 430, 500]; rs.forEach((r, k) => { const n = Math.round(TAU * r / sp / 2) * 2; for (const s of [1, -1]) for (let j = 0; j < n / 2; j++) { const a = -PI / 2 + s * (j + .5) / n * TAU + k * 0; P.push({ x: Math.cos(a) * r, y: Math.sin(a) * r, ux: -Math.sin(a) * s, uy: Math.cos(a) * s, i: j + rs.slice(0, k).reduce((q, w) => q + Math.round(TAU * w / sp / 4), 0) }); } }); }
    this.max = Math.max(...P.map(p => p.i)) + 1; const T0 = R.r(25, 28), v0 = 5.5; let q = 1.01; for (let it = 0; it < 60; it++) { let s = 0, v = v0; for (let i = 0; i < this.max; i++) { s += 1 / v; v *= q; } q *= 1 + (s - T0) * .00012; } this.tm = [.7]; let v = v0; for (let i = 0; i < this.max; i++) { this.tm.push(this.tm[i] + 1 / v); v *= q; }
    P.forEach(p => { p.t = this.tm[p.i]; p.h = p.i / this.max; }); this.ord = P.slice().sort((a, b) => a.y - b.y); this.k = 0; this.mode = 0; this.end = this.tm[this.max]; this.fl = 0; this.hs = R.r(.8, 1.6); this.tilt = R.r(.70, .78); this.dw = this.form === 'snake' ? 88 : this.form === 'rings' ? 62 : 58; this.dh = R.r(66, 76);
  }
  update(dt) {
    const { S } = this; this.heat = this.k / this.max; while (this.k < this.max && this.t >= this.tm[this.k]) { const p = this.P[this.k], x = p ? p.x : 0; S.step(4 + Math.round((this.k % 24) * .75 + Math.floor(this.k / 24) % 3), .62, x / 500); S.fx('tick', .45, x / 500, 1 + this.heat * .3, .02); this.k++; }
    if (!this.mode && this.t > this.end + .25) { this.mode = 1; this.q = this.t; S.finale(); this.shake(20); this.fl = .25; this.fx.wave(0, 0, 60, 1200, 26, this.L.ink, 1.1); this.finish(4.3); } if (this.mode && !this.up && this.t > this.q + 1.6) { this.up = 1; S.fx('whoosh', .55); }
  }
  ang(p) {                                             // cae acelerando, se apoya en la siguiente
    let u = this.t - p.t; if (u <= 0) return 0; const M = 1.30; let a = Math.min(M, 34 * u * u * (1 + u * 3)); if (a >= M) { const v = u - .19; a = M - Math.exp(-Math.max(0, v) * 14) * Math.abs(Math.sin(v * 30)) * .07; } if (this.mode) { const v = this.t - this.q - 1.6 - (1 - p.h) * .8; if (v > 0) a *= 1 - backOut(v / .45); } return a;
  }
  render(g) {
    const { L } = this, ct = this.tilt, st = Math.sqrt(1 - ct * ct), e0 = this.t; this.cam(g, 0, 10, 1.0); if (this.fl > 0) { g.flash([1, 1, 1], this.fl); this.fl -= .03 * this.k60; } const base = L.light ? mixL([1, 1, 1], L.bg1, .15) : L.mid ? mixL(L.ink, L.bg0, .12) : mixL(L.ink, L.bg0, .30), w = this.dw / 2, H = this.dh, th = 11;
    const face = (P, c) => g.quad(P[0], P[1], P[2], P[3], P[4], P[5], P[6], P[7], c);
    for (const p of this.ord) { g.put(p.x + 6, p.y * ct + 10, w * 1.0, w * .8, 1, 0, 3, w, L.light ? L.ink : [0, 0, 0], L.light ? .16 : .35, 1.4, 0, 0, 0); }
    for (const p of this.ord) {
      const ap = backOut((e0 - p.h * .25) / .4), a = this.ang(p), ca = Math.cos(a), sa = Math.sin(a), ux = p.ux, uy = p.uy, nx = -uy, ny = ux, c = L.ramp.cy(this.h0 + p.h * this.hs), h = H * ap; if (ap <= 0) continue;
      const pt = (al, z, s) => { const q = al * ca + z * sa, zz = Math.max(0, -al * sa + z * ca); return [p.x + ux * q + nx * w * s, (p.y + uy * q + ny * w * s) * ct - zz * st]; };
      const A = pt(0, 0, -1), B = pt(0, 0, 1), C = pt(0, h, 1), D = pt(0, h, -1), E = pt(-th, 0, -1), F = pt(-th, 0, 1), G = pt(-th, h, 1), I = pt(-th, h, -1), lit = u => u, k = clamp(a / 1.0), cT = mixL(base, c, .15 + .85 * k), cB = mixL(c, [1, 1, 1], .05 + .10 * k), cS = mixL(c, L.bg1, .40), cF = mixL(base, L.bg1, .30);
      // caras visibles: el ojo mira desde abajo-arriba (y+, z+)
      const vis = (P, Q, Rr) => (Q[0] - P[0]) * (Rr[1] - P[1]) - (Q[1] - P[1]) * (Rr[0] - P[0]); const fs = [[E, I, G, F, cB], [A, B, C, D, cF], [D, C, G, I, cT], [A, D, I, E, cS], [B, F, G, C, cS]];
      for (const [P, Q, Rr, Sx, cc] of fs) if (vis(P, Q, Rr) > 0) face([...P, ...Q, ...Rr, ...Sx], cc);
    }
    if (this.mode) { const u = this.t - this.q; for (const p of this.ord) { const v = u - .1 - (Math.hypot(p.x, p.y) / 1100); if (v > 0 && v < .5) g.glow(p.x, p.y * ct, 70, L.ramp.cy(this.h0 + p.h * this.hs), .35 * (1 - v * 2)); } } this.fx.draw(g);
  }
};
