/* scenes4.js: ritmo, ondas, órbitas y geometría en movimiento. */
'use strict';

/* ===== Caos: bolas casi idénticas que se separan rebote a rebote... y el tiempo da marcha atrás ===== */
SCENES.chaos = class extends Scene {
  static looks = 'd';
  init() {
    const { R } = this, N = this.N = this.o('N', () => 300); this.T1 = this.o('T1', () => R.r(19.5, 21.5)); this.h0 = R.n(); this.span = R.r(.7, 1); this.Rw = 480; this.py = -30; this.r = 13 * this.tb; this.mode = 0; this.sg = 0; this.fl = 0; this.spr = 0; this.rec = []; this.ev = []; this.rim = new Rim(this.Rw);
    const f = R.i(0, 3), g0 = R.r(TAU), O = this.Ob = [], pon = (n, d, r, a = g0) => { for (let i = 0; i < n; i++) O.push({ x: Math.cos(a + i / n * TAU) * d, y: Math.sin(a + i / n * TAU) * d, r, f: 0 }); }; if (f === 0) pon(1, 0, 130); else if (f === 1) pon(3, 225, 72); else if (f === 2) { pon(1, 0, 62); pon(5, 270, 44); } else { pon(4, 235, 58); pon(1, 0, 48); }
    const a = R.r(TAU), b = a + PI + R.r(-.45, .45), e = Math.pow(10, R.r(-10, -8.6)); this.X = new Float64Array(N * 4); this.cur = new Float32Array(N * 2); this.prv = new Float32Array(N * 2); this.lx = new Float32Array(N); this.ly = new Float32Array(N); for (let i = 0; i < N; i++) { const k = b + (i / N - .5) * e; this.X.set([Math.cos(a) * 395, Math.sin(a) * 395, Math.cos(k) * 820, Math.sin(k) * 820], 4 * i); } this.copia(); this.prv.set(this.cur);
  }
  copia() { for (let i = 0; i < this.N; i++) { this.cur[2 * i] = this.X[4 * i]; this.cur[2 * i + 1] = this.X[4 * i + 1]; } }
  /* recta y rebote exacto; apunta los golpes de unas pocas para que suenen, también al rebobinar */
  mueve(h) {
    const { X, Ob, N } = this, l = this.Rw - this.r - 7, E = [], paso = Math.max(1, Math.floor(N / 24)); for (let i = 0; i < N; i++) {
      const q = 4 * i; X[q] += X[q + 2] * h; X[q + 1] += X[q + 3] * h; const x = X[q], y = X[q + 1], d = Math.hypot(x, y); let nx = 0, ny = 0, k = -2, p = 0; if (d > l) { nx = -x / d; ny = -y / d; p = d - l; k = -1; } else for (let j = 0; j < Ob.length; j++) { const o = Ob[j], dx = x - o.x, dy = y - o.y, m = o.r + this.r, w = Math.hypot(dx, dy); if (w < m) { nx = dx / w; ny = dy / w; p = m - w; k = j; break; } }
      if (k === -2) continue; const v = X[q + 2] * nx + X[q + 3] * ny; if (v >= 0) continue; const back = p / -v; X[q] -= X[q + 2] * back; X[q + 1] -= X[q + 3] * back; X[q + 2] -= 2 * v * nx; X[q + 3] -= 2 * v * ny; X[q] += X[q + 2] * back; X[q + 1] += X[q + 3] * back; if (i % paso === 0) E.push([X[q], X[q + 1], k]);
    } return E;
  }
  golpes(E) { const S = this.S, m = E.length; E.forEach(([x, y, k], i) => { if (k < 0) this.rim.hit(Math.atan2(y, x), 90 + 420 / m); else this.Ob[k].f = 1; if (i < 3) S.hit(clamp(.5 - y / 900) * .7 + i * .1, .55, x / 500); }); }
  update(dt) {
    const { S, N } = this, t = this.t; this.prv.set(this.cur); this.rim.step(dt); for (const o of this.Ob) o.f *= Math.exp(-dt * 8);
    if (this.mode === 0) { const E = this.mueve(dt * (1 - smooth(this.T1 - .8, this.T1, t) * .97)); this.copia(); this.rec.push(this.cur.slice()); this.ev.push(E); this.golpes(E); if (t > this.T1) { this.mode = 1; this.q = t; this.p = this.rec.length - 1; S.fx('whoosh', .8, 0, .8); } }
    else if (this.mode === 1) { const u = t - this.q, sp = lerp(.05, 2.15, smooth(0, 2.2, u)) * lerp(1, .45, smooth(260, 20, this.p)), p0 = Math.floor(this.p); this.p -= sp; if (this.p <= 0) { this.p = 0; this.mode = 2; this.q = t; S.finale(); this.shake(24); this.fl = .35; const [x, y] = this.pos(0, 1); this.fx.wave(x, y, 20, 900, 26, this.L.ink, 1); this.fx.burst(x, y, 60, 900, 8, i => this.L.ramp.cy(this.h0 + i / 60), 1.2); this.finish(2.2); } const i = Math.floor(this.p), f = this.p - i, A = this.rec[i], B = this.rec[Math.min(i + 1, this.rec.length - 1)]; for (let k = 0; k < 2 * N; k++) this.cur[k] = A[k] + (B[k] - A[k]) * f; for (let k = i + 1; k <= p0; k++) this.golpes(this.ev[k]); }
    // dispersión: cuánto se han separado
    let sx = 0, sy = 0, qx = 0, m = 0; for (let i = 0; i < N; i += 5) { const x = this.cur[2 * i], y = this.cur[2 * i + 1]; sx += x; sy += y; qx += x * x + y * y; m++; } this.spr = clamp(Math.sqrt(Math.max(0, qx / m - (sx / m) ** 2 - (sy / m) ** 2)) / 300); this.heat = .15 + .85 * this.spr;
  }
  pos(i, a) { return [lerp(this.prv[2 * i], this.cur[2 * i], a), lerp(this.prv[2 * i + 1], this.cur[2 * i + 1], a) + this.py]; }
  render(g) {
    const { N, L, py } = this, A = g.a, e = this.in(.6), u = Math.pow(this.spr, .5), col = i => L.ramp.cy(this.h0 + i / N * this.span), al = lerp(.06, .5, u), T = []; this.cam(g); if (this.fl > 0) { g.flash([1, 1, 1], this.fl); this.fl -= .03 * this.k60; } for (let i = 0; i < N; i++) T.push(this.pos(i, A)); g.disc(0, py, this.Rw * e, L.pane, L.paneA);
    this.trail(g, .32, () => { for (let i = 0; i < N; i++) { const [x, y] = T[i]; if (this.sg > 1) g.line(this.lx[i], this.ly[i], x, y, lerp(9, 3.5, u), col(i), al, L.dark ? .6 : 0); this.lx[i] = x; this.ly[i] = y; } }, .85, L.dark ? .6 : 0, false); this.sg++;
    const w = mixL(L.ink, L.bg0, .35); this.Ob.forEach((o, j) => { const c = L.ramp.cy(this.h0 + j * .17 + .5); if (o.f > .05) g.glow(o.x, o.y + py, o.r * 2, c, o.f * .4); g.disc(o.x, o.y + py, o.r * e * (1 + o.f * .05), mixL(w, c, o.f * .8), 1); g.disc(o.x, o.y + py, (o.r - 9) * e * (1 + o.f * .05), L.hole, 1); });
    const r = this.r * lerp(1.5, .85, u) * e; for (let i = N - 1; i >= 0; i--) { const [x, y] = T[i]; g.ball(x, y, r, mixL(col(i), [1, 1, 1], .15)); } g.glow(T[0][0], T[0][1], 110, L.ramp.cy(this.h0), .5 * (1 - this.spr)); this.rim.draw(g, 0, py, 13, L.ink, 1, L.ramp.cy(this.h0 + .3), e); this.fx.draw(g);
  }
};

/* ===== Ritmos: cada bola lleva su compás; se desordenan y acaban golpeando todas a la vez ===== */
SCENES.rhythm = class extends Scene {
  init() {
    const { R } = this; this.v = this.o('v', () => R.pick(['circle', 'arc', 'drop', 'circle', 'drop'])); const N = this.N = this.o('N', () => R.i(15, 21)); this.T = R.r(35, 39); this.k0 = this.v === 'drop' ? R.i(17, 22) : this.v === 'arc' ? R.i(26, 35) : R.i(10, 14); this.h0 = R.n(); this.span = R.r(.7, 1.3); this.p = new Float32Array(N).fill(-9); this.c = new Int32Array(N); this.sgn = R.sign(); this.fl = 0; this.lx = new Float32Array(N); this.ly = new Float32Array(N); this.first = 1; this.sym = R.pick([1, 1, 2, 3]); this.t0 = .55;
  }
  cyc(i) { return this.k0 + (this.v === 'circle' ? this.N - 1 - i : this.N - 1 - i); }
  phase(i, t) { return clamp((t - this.t0) / this.T) * this.cyc(i); }
  pos(i, t) {
    const u = this.phase(i, t), N = this.N; if (this.v === 'drop') { const f = u - Math.floor(u), k = this.cyc(i), Hm = 1330 * this.k0 / k, x = lerp(-470, 470, i / (N - 1)); return [x, 640 - (1 - Math.abs(2 * f - 1)) * Hm]; }
    const r = lerp(70, 492, i / (N - 1)); if (this.v === 'circle') { const a = -PI / 2 + this.sgn * u * TAU; return [Math.cos(a) * r, Math.sin(a) * r - 30]; } const f = mod(u, 2), q = f < 1 ? f : 2 - f, a = PI + q * PI; return [Math.cos(a) * r, Math.sin(a) * r + 200];
  }
  update(dt) {
    const { S, N } = this, t = this.t, un = clamp((t - this.t0) / this.T); this.heat = un < .5 ? un * 1.6 : lerp(.8, .55, un); const m = this.v === 'circle' ? this.sym : 1;
    for (let i = 0; i < N; i++) { const c = Math.floor(this.phase(i, t) * m + 1e-6); if (c !== this.c[i] && t > this.t0) { this.c[i] = c; this.p[i] = t; const [x, y] = this.pos(i, t), cl = this.L.ramp.cy(this.h0 + i / N * this.span); if (un < .999 && c % m === 0) S.out(S.deg(this.v === 'drop' ? i : N - 1 - i) + (S.root > 50 ? 0 : 12), lerp(.62, .42, un), (i / N - .5) * 1.4); if (this.v === 'drop') this.fx.wave(x, 640, 6, 60, 6, cl, .4); } }
    if (!this.mode && un >= 1) { this.mode = 1; this.q = t; S.finale(); this.shake(28); this.fl = .35; for (let i = 0; i < N; i++) { const [x, y] = this.pos(i, t), c = this.L.ramp.cy(this.h0 + i / N * this.span); this.fx.burst(x, y, 7, 620, 6, c, 1, 300); this.fx.wave(x, y, 10, 130, 9, c, .7); } this.finish(2.4); }
  }
  render(g) {
    const { N, L, v } = this, A = g.a, t = this.t - DT * (1 - A), e = this.in(.6), out = this.mode ? smooth(1.2, 1.9, this.t - this.q) : 0; this.cam(g); if (this.fl > 0) { g.flash([1, 1, 1], this.fl); this.fl -= .03 * this.k60; }
    const cy = v === 'arc' ? 200 : -30, col = i => L.ramp.cy(this.h0 + i / N * this.span);
    if (v === 'drop') for (let i = 0; i < N; i++) { const x = lerp(-470, 470, i / (N - 1)), p = Math.exp(-(t - this.p[i]) * 6), w = 940 / (N - 1) * .74, c = col(i); g.box(x, 640 + 24 + p * 9, w * e * (1 - out), 20, 0, 8, mixL(mixL(c, L.bg1, L.light ? .35 : .55), mixL(c, [1, 1, 1], .4), p), 1); { const f = this.phase(i, t), q = Math.exp(-mod(f - .5, 1) * 9), H = 1330 * this.k0 / this.cyc(i); g.box(x, 640 - H - 24 - q * 6, w * .7 * e * (1 - out), 12, 0, 6, mixL(c, L.bg1, lerp(L.light ? .45 : .65, .1, q)), 1); } if (p > .05) g.glow(x, 650, 110, c, p * .5); }
    else for (let i = 0; i < N; i++) { const r = lerp(70, 492, i / (N - 1)), p = Math.exp(-(t - this.p[i]) * 4.5), c = col(i); if (v === 'circle') g.circle(0, cy, r * e * (1 - out), 2.4 + p * 3.5, mixL(c, [1, 1, 1], p * .5), lerp(L.light ? .4 : .24, .95, p), 0); else g.arc(0, cy, r * e * (1 - out), 2.4 + p * 3.5, PI, TAU, mixL(c, [1, 1, 1], p * .5), lerp(L.light ? .4 : .24, .95, p), 0, false); }
    if (v === 'circle') for (let k = 0; k < this.sym; k++) { const a = -PI / 2 + k / this.sym * TAU; g.line(Math.cos(a) * 36, cy + Math.sin(a) * 36, Math.cos(a) * 522 * e, cy + Math.sin(a) * 522 * e, 5, L.ink, .8 * (1 - out)); } else if (v === 'arc') g.line(-522 * e, cy + 14, 522 * e, cy + 14, 6, L.ink, .85 * (1 - out));
    const rb = (v === 'drop' ? Math.min(23, 940 / (N - 1) * .36) : 15) * this.tb, P = [], sub = Math.max(1, Math.ceil(this.fd * 90)); this.trail(g, (v === 'drop' ? .16 : .11), () => { for (let i = 0; i < N; i++) for (let k = 1; k <= sub; k++) { const q = this.pos(i, t - this.fd * (1 - k / sub)); if (k === sub) P.push(q); if (!this.first && Math.hypot(q[0] - this.lx[i], q[1] - this.ly[i]) < 260) g.seg(this.lx[i], this.ly[i], q[0], q[1], rb * 1.35, col(i), .55, L.dark ? .5 : 0); this.lx[i] = q[0]; this.ly[i] = q[1]; } }, (L.dark ? .85 : .6) * (1 - out), L.dark ? .5 : 0); this.first = 0;
    if (v !== 'drop') { g.rb(); const cy2 = v === 'arc' ? 200 : -30; for (let i = 0; i < N - 1; i++) { const a = P[i], b = P[i + 1], a1 = Math.atan2(a[1] - cy2, a[0]), da = angDiff(Math.atan2(b[1] - cy2, b[0]), a1), r1 = Math.hypot(a[0], a[1] - cy2), r2 = Math.hypot(b[0], b[1] - cy2), m = Math.max(2, Math.ceil(Math.abs(da) * 7)); for (let k = 0; k < m; k++) { const f = k / m, an = a1 + da * f, r = lerp(r1, r2, f); g.rp(Math.cos(an) * r, cy2 + Math.sin(an) * r, 5, mixL(col(i), col(i + 1), f), lerp(.85, .35, clamp(Math.abs(da) / PI)) * (1 - out)); } } g.rp(P[N - 1][0], P[N - 1][1], 5, col(N - 1), .8 * (1 - out)); g.re(false, L.dark ? .4 : 0); }
    for (let i = 0; i < N; i++) { const [x, y] = P[i], p = Math.exp(-(t - this.p[i]) * 7), c = col(i); g.shadow(x, y, rb, .22); g.glow(x, y, rb * 3.6, c, .3 + p * .4); g.ball(x, y, rb * (1 + p * .3) * e * (1 - out), mixL(c, [1, 1, 1], .15 + p * .5)); } this.fx.draw(g);
  }
};

/* ===== Olas: una bola golpea una superficie de cientos de esferas y las ondas se cruzan ===== */
SCENES.ripple = class extends Scene {
  init() {
    const { R } = this, M = this.M = 116; this.RR = 452; this.u = new Float32Array(M * M); this.w = new Float32Array(M * M); this.mask = new Uint8Array(M * M); for (let y = 0; y < M; y++) for (let x = 0; x < M; x++) { const a = (x - (M - 1) / 2) / (M / 2 - 2), b = (y - (M - 1) / 2) / (M / 2 - 2); this.mask[y * M + x] = a * a + b * b < 1 ? 1 : 0; }
    this.D = []; const form = this.form = this.o('form', () => R.pick(['polar', 'hex', 'polar', 'sun'])), st = this.st = 25; if (form === 'hex') { for (let j = -22; j <= 22; j++) for (let i = -22; i <= 22; i++) { const x = (i + (j & 1) / 2) * st, z = j * st * .866; if (x * x + z * z < 440 ** 2) this.D.push([x, z]); } } else if (form === 'sun') { const n = 1150; for (let i = 0; i < n; i++) { const r = 440 * Math.sqrt((i + .5) / n), a = i * 2.39996323; this.D.push([Math.cos(a) * r, Math.sin(a) * r]); } } else { this.D.push([0, 0]); for (let k = 1; k <= 18; k++) for (let i = 0; i < 6 * k; i++) { const a = i / (6 * k) * TAU + k * .0; this.D.push([Math.cos(a) * k * 24.4, Math.sin(a) * k * 24.4]); } }
    this.D.sort((a, b) => a[1] - b[1]); this.tilt = R.r(.60, .78); this.c = R.r(820, 960); this.bl = []; this.h0 = R.n(); this.sp = R.r(.35, .7); this.turn = R.r(-.12, .12); this.rad = R.r(9.4, 10.6) * this.tb; this.mode = 0; const sy = this.o('sy', () => R.pick([3, 4, 5, 6]));
    this.plan = []; let t = .15; const add = (n, r, h, a0 = 0, d = 1) => { for (let i = 0; i < n; i++) this.plan.push({ t, x: Math.cos(a0 + i / n * TAU) * r, z: Math.sin(a0 + i / n * TAU) * r, h }); t += d; };
    add(1, 0, 520, 0, 2.6); add(1, 0, 640, 0, 2.4); add(2, 200, 560, R.r(TAU), 2.3); add(sy, 230, 600, R.r(TAU), 2.2); add(3, 270, 580, R.r(TAU), 2.0); add(1, 0, 700, 0, 1.7); add(2, 330, 620, R.r(TAU), 1.6); add(1, 0, 760, 0, 1.5); add(sy, 300, 600, R.r(TAU), 1.5); add(sy * 2, 330, 620, R.r(TAU), 1.4); add(sy, 150, 640, R.r(TAU), 1.4); add(1, 0, 780, 0, 1.5); add(sy, 390, 620, R.r(TAU), 1.5); add(sy * 2, 240, 640, R.r(TAU), 1.5); add(sy * 3, 380, 640, 0, 1.5); add(sy * 4, 420, 700, 0, 2.0); this.end = t; this.pi = 0; this.fl = 0; this.fly = null;
  }
  push(x, z, p, s = 34) { const M = this.M, k = (M / 2 - 2) / this.RR, cx = x * k + (M - 1) / 2, cz = z * k + (M - 1) / 2, r = Math.ceil(s * k * 2.4); for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) { const a = Math.round(cx) + i, b = Math.round(cz) + j; if (a < 0 || b < 0 || a >= M || b >= M) continue; const d = ((a - cx) ** 2 + (b - cz) ** 2) / (s * k) ** 2; this.w[b * M + a] -= p * Math.exp(-d) * (1 - d * .35); } }
  update(dt) {
    const { M, u, w, mask, S } = this, t = this.t, H = 2, h = dt / H, dx = this.RR / (M / 2 - 2), c2 = (this.c / dx) ** 2; this.heat = clamp(t / this.end); const damp = this.mode ? 1.7 : .50;
    for (let s = 0; s < H; s++) { for (let y = 1; y < M - 1; y++) { const o = y * M; for (let x = 1; x < M - 1; x++) { const i = o + x; if (!mask[i]) continue; const q = u[i], a = mask[i - 1] ? u[i - 1] : q, b = mask[i + 1] ? u[i + 1] : q, c = mask[i - M] ? u[i - M] : q, d = mask[i + M] ? u[i + M] : q; w[i] += ((a + b + c + d - 4 * q) * c2 - q * 9 - w[i] * damp) * h; } } for (let i = 0; i < u.length; i++) u[i] += w[i] * h; }
    while (this.pi < this.plan.length && t >= this.plan[this.pi].t) { const p = this.plan[this.pi++]; this.bl.push({ x: p.x, z: p.z, y: 1400, vy: -1900, n: 0, h: 1400, i: Math.sqrt(4200 * p.h), c: this.pi * .13 }); }
    for (let i = this.bl.length - 1; i >= 0; i--) { const b = this.bl[i]; b.py = b.y; b.y += b.vy * dt; if (b.y > 1500) { this.bl.splice(i, 1); continue; } if (b.y < 20 && b.vy < 0) { b.n++; const v = b.i, m = this.bl.length; this.push(b.x, b.z, clamp(v * (m > 8 ? 1.7 : 3.6), 0, 7000), m > 8 ? 32 : 44); S.hit(1 - Math.min(.8, Math.hypot(b.x, b.z) / 520) - (m > 6 ? this.R.r(.2) : 0) + (b.n > 1 ? .15 : 0), .85, b.x / 500); if (b.n === 1) S.fx('bloop', .4, b.x / 500, this.R.r(.7, 1.1)); b.vy = 1500; b.y = 20; } }
    if (!this.mode && t > this.end) { this.mode = 1; this.q = t; S.fx('riser', .7); }
    if (this.mode === 1) { const v = t - this.q; if (v > .35 && !this.k1) { this.k1 = 1; for (let k = 0; k < 90; k++) { const a = k / 90 * TAU; this.push(Math.cos(a) * 425, Math.sin(a) * 425, 900, 36); } this.w = w; S.fx('whoosh', .6); }
      if (this.k1 && !this.fly && v > .35 + this.RR / this.c * 1.0) { S.finale(); this.shake(36); this.fl = .3; this.fly = this.D.map(([x, z]) => { const d = Math.hypot(x, z), p = Math.exp(-((d / 230) ** 2)); return { y: 0, v: p * this.R.r(1000, 2300) + this.R.r(120, 420), x: 0, z: 0, vx: x * p * this.R.r(.2, 1.6), vz: z * p * this.R.r(.2, 1.6), on: 1 }; }); for (let i = 0; i < u.length; i++) { u[i] *= .2; w[i] = 0; } this.q2 = t; this.finish(4.1); }
      if (this.fly) for (let i = 0; i < this.fly.length; i++) { const f = this.fly[i]; if (!f.on) { f.x *= 1 - 9 * dt; f.z *= 1 - 9 * dt; continue; } if (f.o === undefined) { f.o = f.v; f.v /= 2; } if (f.v > 0 && f.y > f.o * f.o / 3800) f.v = -f.v; f.y += f.v * dt; const back = smooth(.5, 1.6, t - this.q2); f.x += f.vx * dt; f.z += f.vz * dt; f.vx *= 1 - 2 * dt; f.vz *= 1 - 2 * dt; f.x *= 1 - 4.5 * back * dt; f.z *= 1 - 4.5 * back * dt; if (f.y < 0) { f.y = 0; if (f.v < -150 && f.b === undefined) { f.b = 1; f.v *= -.6; f.o = f.v * 2; const [x, z] = this.D[i]; if (i % 9 === 0) { S.hit(this.R.r(.4, 1), .35, x / 500); } this.push(x, z, 60, 26); } else f.on = 0; } } }
  }
  proj(x, y, z) { const c = Math.cos(this.rt || 0), s = Math.sin(this.rt || 0), X = (x * c - z * s) * 1.06, Z = (x * s + z * c) * 1.06, a = this.tilt, up = y * Math.cos(a) - Z * Math.sin(a), dp = y * Math.sin(a) + Z * Math.cos(a), k = 2300 / (2300 - dp); return [X * k, 60 - up * k, k]; }
  samp(x, z) { const M = this.M, k = (M / 2 - 2) / this.RR, a = x * k + (M - 1) / 2, b = z * k + (M - 1) / 2, i = Math.floor(a), j = Math.floor(b), f = a - i, g = b - j, u = this.u, q = j * M + i; return lerp(lerp(u[q], u[q + 1], f), lerp(u[q + M], u[q + M + 1], f), g); }
  render(g) {
    const { L, D } = this, A = g.a, e = this.t; this.rt = this.turn * Math.sin(this.t * .22); this.cam(g); if (this.fl > 0) { g.flash([1, 1, 1], this.fl); this.fl -= .03 * this.k60; } const [, by, bk] = this.proj(0, -26, 0); if (L.light) g.put(0, by + 60, 640, 420, 1, 0, 3, 1, L.ink, .16, 1.3, 0, 0, 0); else g.put(0, by, 660, 480, 1, 0, 3, 1, L.ramp.cy(this.h0), .10 * L.glow, 1.4, 0, 0, L.dark ? 1 : .6);
    const bs = this.bl.map(b => ({ b, z: b.x * Math.sin(this.rt) + b.z * Math.cos(this.rt) })).sort((a, b) => a.z - b.z); let bi = 0; const drawB = b => { const y = lerp(b.py ?? b.y, b.y, A), [x, sy, k] = this.proj(b.x, y, b.z), [sx, s2] = this.proj(b.x, this.samp(b.x, b.z), b.z), c = mixL(L.ramp.cy(this.h0 + b.c + .5), [1, 1, 1], .45), r = 24 * k * this.tb; g.put(sx, s2, r * 1.5, r * .9, 1, 0, 3, 1, [0, 0, 0], .32 * clamp(1 - y / 900), 1.6, 0, 0, 0); g.glow(x, sy, r * 3.4, c, .4); g.ball(x, sy, r * clamp((b.h - b.y) / 60 + .15), c); };
    for (let i = 0; i < D.length; i++) {
      const [x, z] = D[i]; while (bi < bs.length && bs[bi].b.z < z) drawB(bs[bi++].b); const f = this.fly && this.fly[i], h = this.samp(x, z), y = h + (f ? f.y : 0), d = Math.hypot(x, z), ap = backOut((e * 1.6 - d / 900) / .45); if (ap <= 0) continue; const [X, Y, k] = this.proj(x + (f ? f.x : 0), y, z + (f ? f.z : 0)), q = clamp(.5 + h / 210, 0, 1), c = L.ramp.cy(this.h0 + d / 440 * this.sp * .6 + (q - .5) * this.sp), lit = clamp(h / 110, -.7, .85); g.ball(X, Y, this.rad * k * ap * (1 + clamp(h / 300, -.25, .5)), lit > 0 ? mixL(c, [1, 1, 1], lit * .55) : mixL(c, L.light ? L.ink : L.bg1, -lit * .8));
    } while (bi < bs.length) drawB(bs[bi++].b);
  }
};

/* ===== Pliegues: aros concéntricos que giran en 3D uno tras otro con cada golpe ===== */
SCENES.fold = class extends Scene {
  init() {
    const { R } = this; this.N = this.o('N', () => R.i(20, 27)); this.sides = this.o('sides', () => R.pick([0, 0, 0, 6, 4, 3, 5])); this.pet = this.sides ? 0 : this.o('pet', () => R.pick([0, 0, 5, 6, 8])); this.h0 = R.n(); this.span = R.r(.6, 1.2); this.lag = R.r(.045, .075); this.ax = R.pick([0, 0, R.r(.05, .16), PI / 2]) * R.sign(); this.a0 = R.r(TAU); this.turn = R.pick([1, 1, 2]); this.cy = -40; this.out = R.chance(.7);
    this.B = []; let t = .75, d = 1.9; while (t < 34) { this.B.push(t); t += d; d = Math.max(.42, d * .935); } this.last = t; this.spin = this.sides ? TAU / this.sides / 2 * R.pick([0, 1]) : R.pick([0, .5]); this.k = 0; this.fl = 0; this.y = 0; this.dirs = this.B.map(() => R.sign()); this.axs = this.B.map((_, i) => R.chance(.5) ? 0 : i * R.r(.2, .8)); this.dur = R.r(.95, 1.2); this.alt = R.chance(.4);
  }
  /* ángulo acumulado del aro i */
  ang(i, t) { let a = 0, s = 0; const l = (this.out ? i : this.N - 1 - i) * this.lag; for (let k = 0; k < this.B.length; k++) { const u = (t - this.B[k] - l) / this.dur; if (u <= 0) break; const e = u >= 1 ? 1 : easeIO(u); a += e * PI * this.turn * (this.alt && i % 2 ? -1 : 1); s += e * this.spin; } return [a, s]; }
  update(dt) {
    const { S, B } = this, t = this.t; this.heat = this.k / B.length; while (this.k < B.length && t >= B[this.k]) { const u = this.k / B.length; S.next(.85); S.hit(.05, .55); S.fx('thud', .35 + .3 * u); this.fx.wave(0, 0, 20, 150 + 90 * u, 8, this.L.ink, .5); this.k++; this.pu = t; }
    const e = this.last + this.N * this.lag + this.dur; if (!this.mode && t > e - .35) { this.mode = 1; this.q = t; S.finale(); this.shake(26); this.fl = .3; this.fx.wave(0, 0, 60, 1200, 30, this.L.ink, 1); this.finish(2.6); }
  }
  rad(a) { if (this.sides) { const k = PI / this.sides, m = mod(a, 2 * k) - k; return lerp(1, Math.cos(k) / Math.cos(m) * 1.03, .9); } if (this.pet) return .86 + .15 * Math.cos(a * this.pet); return 1; }
  render(g) {
    const { N, L } = this, A = g.a, t = this.t - DT * (1 - A), e = this.in(.8); this.cam(g, 0, -this.cy); if (this.fl > 0) { g.flash([1, 1, 1], this.fl); this.fl -= .03 * this.k60; } const sh = this.mode ? 1 - easeIn((this.t - this.q - 1.4) / .8) : 1, W0 = 428 / N, ca = Math.cos(this.ax), sa = Math.sin(this.ax);
    const n = this.sides ? this.sides * 24 : this.pet ? this.pet * 30 : 128, st6 = (n + 1) * 6; if (!this.Q) { this.Q = new Float32Array(N * st6); this.C0 = new Float32Array((n + 1) * 3); for (let k = 0; k <= n; k++) { const a = k / n * TAU, m = this.rad(a); this.C0[k * 3] = Math.cos(a) * m; this.C0[k * 3 + 1] = Math.sin(a) * m; } }
    const Q = this.Q, U = this.C0, cs = [], cc = [];
    for (let i = 0; i < N; i++) {
      const r1 = (70 + i * W0) * e * sh, r2 = r1 + W0 * .78 * sh, [th, sp] = this.ang(i, t), ct = Math.cos(th), sn = Math.sin(th), cp = Math.cos(sp), sq = Math.sin(sp); cs.push(ct); cc.push(L.ramp.cy(this.h0 + i / N * this.span));
      for (let k = 0, o = i * st6; k <= n; k++) { const x0 = U[k * 3] * cp - U[k * 3 + 1] * sq, y0 = U[k * 3] * sq + U[k * 3 + 1] * cp, u0 = x0 * ca + y0 * sa, v0 = -x0 * sa + y0 * ca; for (let h = 0; h < 2; h++) { const r = h ? r2 : r1, u = u0 * r, vy = v0 * r * ct, z = v0 * r * sn, q = 1900 / (1900 - z); Q[o++] = (u * ca - vy * sa) * q; Q[o++] = (u * sa + vy * ca) * q; Q[o++] = z; } }
    }
    const half = (i, front) => {
      const ct = cs[i], lit = Math.abs(ct), c0 = ct >= 0 ? cc[i] : mixL(cc[i], L.light ? L.ink : L.bg1, .52), c = mixL(mixL(c0, L.bg1, .30 * (1 - lit)), [1, 1, 1], .16 * (1 - lit)), o = i * st6, ok = k => { const z = Q[o + k * 6 + 2] + Q[o + k * 6 + 8]; return front ? z >= 0 : z < 0; };
      for (let k = 0; k < n; k++) { if (!ok(k)) continue; const a = o + k * 6, b = a + 6; g.quad(Q[a], Q[a + 1], Q[a + 3], Q[a + 4], Q[b + 3], Q[b + 4], Q[b], Q[b + 1], front ? c : mixL(c, L.bg1, clamp(-(Q[a + 2] + Q[b + 2]) / 2600, 0, .35)), 1); }
      const px = g.px() * 1.7; for (const s of [0, 3]) { let on = 0; for (let k = 0; k <= n; k++) { const a = o + k * 6 + s; if (k < n && ok(k)) { if (!on) { g.rb(); on = 1; g.rp(Q[a], Q[a + 1], px, c, 1); } g.rp(Q[a + 6], Q[a + 7], px, c, 1); } else if (on) { g.re(); on = 0; } } }
    };
    if (L.light) g.put(0, 30, 620, 620, 1, 0, 3, 1, L.ink, .13, 1.5, 0, 0, 0); for (let i = N - 1; i >= 0; i--) half(i, false); const pu = Math.exp(-(t - (this.pu || -9)) * 5), c = L.ramp.cy(this.h0 - .12), kb = this.k < this.B.length ? this.k : -1, t0 = kb > 0 ? this.B[kb - 1] : this.B[0] - 1.9, t1 = kb >= 0 ? this.B[kb] : 1e9, d = Math.min(1.9, t1 - t0), f = kb >= 0 ? clamp((t - t0) / d) : 0, hh = Math.min(420, 300 * d * d + 90), y = kb >= 0 ? -(1 - Math.abs(2 * f - 1)) * hh : 0;
    for (let i = 0; i < N; i++) half(i, true); g.glow(0, y, 170, c, .35 + pu * .3); g.shadow(0, y, 40 * this.tb, .3); g.ball(0, y * sh, 40 * this.tb * e * sh * (1 + pu * .14), mixL(c, [1, 1, 1], .4 + pu * .3)); this.fx.draw(g);
  }
};

/* ===== Supernova: una estrella traga y traga materia, colapsa y estalla en galaxia ===== */
SCENES.nova = class extends Scene {
  static looks = 'd';
  init() { this.S.sigue = true;
    const { R } = this; this.M = 2600; this.B = new Balls(this.M); this.h0 = R.n(); this.arms = this.o('arms', () => R.i(2, 5)); this.dir = R.sign(); this.rs = 26; this.mass = 0; this.mode = 0; this.cy = -30; this.pu = 0; this.S1 = 0; this.T = R.r(27, 30); this.spin = R.r(.12, .3); this.fl = 0; this.garm = this.o('garm', () => R.i(2, 4)); this.flat = R.r(.62, 1); this.gr = R.r(-.5, .5);
  }
  update(dt) {
    const { B, S, R } = this, t = this.t; B.save(); this.pu *= Math.exp(-dt * 6); this.heat = this.mode ? .9 : clamp(t / this.T);
    if (this.mode === 0) {
      const rate = lerp(8, 250, Math.pow(clamp(t / this.T), 1.9)); this.S1 += rate * dt; while (this.S1 > 1 && B.n < this.M) { this.S1--; const k = R.i(0, this.arms - 1), a = k / this.arms * TAU + t * this.spin * this.dir + R.g() * lerp(.10, .35, this.heat), r = R.r(560, 700), v = Math.sqrt(this.GM() / r) * R.r(.42, .72); const i = B.add(Math.cos(a) * r, Math.sin(a) * r, -Math.sin(a) * v * this.dir - Math.cos(a) * 60, Math.cos(a) * v * this.dir - Math.sin(a) * 60, R.r(3.2, 6.5) * this.tb, this.h0 + k / this.arms * .5 + R.r(.10)); B.a[i] = 0; }
      if (t > this.T) { this.mode = 1; this.q = t; S.fx('riser', .9); }
    }
    const GM = this.GM() * (this.mode === 1 ? 5 : 1); if (this.mode < 2) for (let i = B.n - 1; i >= 0; i--) { const x = B.x[i], y = B.y[i], d2 = x * x + y * y, d = Math.sqrt(d2), k = GM / (d2 * d + 9000) * dt; B.vx[i] -= x * k; B.vy[i] -= y * k; const dr = this.mode === 1 ? 1.6 : .16; B.vx[i] *= 1 - dr * dt; B.vy[i] *= 1 - dr * dt; B.x[i] += B.vx[i] * dt; B.y[i] += B.vy[i] * dt; if (d < this.rs * .9) { this.mass++; this.pu = Math.min(1.3, this.pu + .35); S.hit(R.r(.3, 1) - this.heat * .1, lerp(.7, .4, this.heat), x / 80); if (this.fx.l.length < 200) this.fx.burst(x, y, 2, 260, 4, this.L.ramp.cy(B.c[i]), .4); B.del(i); } }
    if (this.mode === 0) this.rs += (26 + Math.pow(this.mass, .62) * 1.75 - this.rs) * dt * 3;
    if (this.mode === 1) { const u = t - this.q; this.rs += (lerp(this.rs, u < 1.0 ? 170 : 5, .5) - this.rs) * dt * (u < 1 ? 3 : 22); this.sh = Math.max(this.sh, 12 * u); if (u > 1.55) { this.mode = 2; this.q = t; this.fl = .55; S.finale(); this.shake(60); S.fx('shatter', .5, 0, .6); this.fx.wave(0, 0, 20, 1500, 60, [1, 1, 1], 1.4); this.fx.wave(0, 0, 10, 1000, 26, this.L.ramp.cy(this.h0), 1.7); B.n = 0; for (let i = 0; i < this.M; i++) { const a = R.r(TAU), v = Math.pow(R.n(), .6) * 1900 + 80, j = B.add(0, 0, Math.cos(a) * v, Math.sin(a) * v, R.r(2.4, 6) * this.tb, this.h0 + v / 1900 * .7); const u = Math.sqrt(R.n()), k = R.i(0, this.garm - 1); B.a[j] = 40 + 450 * u; B.b[j] = k / this.garm * TAU + u * 4.6 * -this.dir + R.g() * .20 * (1.3 - u); } this.finish(7); } }
    if (this.mode === 2) { const u = t - this.q, k = smooth(.7, 2.8, u), c = Math.cos(this.gr), s = Math.sin(this.gr); this.rs = lerp(this.rs, 34, dt * 2); for (let i = 0; i < B.n; i++) { B.vx[i] *= 1 - 1.5 * dt; B.vy[i] *= 1 - 1.5 * dt; B.x[i] += B.vx[i] * dt; B.y[i] += B.vy[i] * dt; if (k > 0) { const r = B.a[i], a = B.b[i] + u * this.dir * (260 / (r + 160)), X = Math.cos(a) * r, Y = Math.sin(a) * r * this.flat, w = Math.min(1, k * 5 * dt * (1 + k * 2)); B.x[i] += (X * c - Y * s - B.x[i]) * w; B.y[i] += (X * s + Y * c - B.y[i]) * w; B.vx[i] *= 1 - k * .1; B.vy[i] *= 1 - k * .1; } } if (Math.floor(u * 5) !== Math.floor((u - dt) * 5) && u < 5.4) S.next(.45, Math.sin(u * 3) * .6); }
  }
  GM() { return 3.4e7 * (1 + this.mass * .0016); }
  render(g) {
    const { B, L } = this, A = g.a; this.cam(g, 0, -this.cy); if (this.fl > 0) { g.flash([1, 1, 1], this.fl); this.fl -= .02 * this.k60; } const n = B.n, gal = this.mode === 2 ? smooth(1.2, 3, this.t - this.q) : 0;
    this.trail(g, lerp(.42, .16, gal), () => { for (let i = 0; i < n; i++) { const x = B.gx(i, A), y = B.gy(i, A); g.line(B.lx[i], B.ly[i], x, y, B.r[i] * .95, L.ramp.cy(B.c[i]), .34, L.dark ? .75 : 0); B.lx[i] = x; B.ly[i] = y; } }, .9, L.dark ? .7 : 0, false);
    for (let i = 0; i < n; i++) g.disc(B.gx(i, A), B.gy(i, A), B.r[i] * (gal ? .8 : 1), mixL(L.ramp.cy(B.c[i]), [1, 1, 1], .30 * (1 - gal * .6)), gal ? .9 : 1, .35);
    const c = this.mode === 2 ? mixL(L.ramp.cy(this.h0), [1, 1, 1], .6) : mixL(L.ramp.cy(this.h0 + this.heat * .45), [1, 1, 1], .35 + this.pu * .25), r = this.rs * (1 + this.pu * .10) * this.in(.5); g.glow(0, 0, r * 5.5 + 60, c, .5 + this.pu * .25, 2.8); g.glow(0, 0, r * 2.2, c, .8, 1.6); g.disc(0, 0, r, mixL(c, [1, 1, 1], .35)); g.put(0, 0, r, r, 1, 0, 3, r, [1, 1, 1], .8, 1.1, 0, 0, 0); this.fx.draw(g);
  }
};
