/* scenes3.js: cuerpos blandos, líquido, arena, territorio y células. */
'use strict';

/* ===== Gelatina: cuerpos blandos que rebotan, se aplastan y llenan la caja ===== */
SCENES.jelly = class extends Scene {
  init() {
    const { R } = this; this.J = []; this.X = 480; this.F = 700; this.next = .1; { const n = R.i(30, 38), m = Math.min(110, Math.round(n / this.tb ** 2)); this.max = this.o('max', () => m); this.paso = n / m; } this.cnt = 0; this.h0 = R.n(); this.mode = 0; this.P = new Balls(1800); this.top = -655; this.sway = R.r(1.1, 2.1); this.fl = 0; this.kind = this.o('kind', () => R.pick([0, 0, 1, 2])); this.size = this.o('size', () => R.r(.92, 1.08)) * this.tb; this.floor = this.F;
  }
  drop() {
    const { R, P } = this, u = this.cnt / this.max, r = this.size * (R.chance(.18) ? R.r(120, 150) : R.r(66, 108)), n = clamp(Math.round(r / 5.4), 12, 26), x = Math.sin(this.t * this.sway + 1) * 300 * R.r(.4, 1), y = -1000 - r, st = P.n; for (const o of this.J) if (Math.hypot(o.x - x, o.y - y) < (o.r + r) * 1.05) { this.next = this.t + .12; return; } const pr = Math.sin(PI / n) * r * .98, sides = this.kind === 1 ? 4 : this.kind === 2 ? R.pick([3, 4, 5, 60]) : 60, rot = R.r(TAU), va = R.r(-260, 260);
    const id = this.J.length, sh = []; for (let i = 0; i < n; i++) { const a = i / n * TAU, k = PI / sides, m = mod(a + rot, 2 * k) - k, q = sides > 9 ? 1 : lerp(1, Math.cos(k) / Math.cos(m) * 1.12, .75); const px = Math.cos(a) * r * q, py = Math.sin(a) * r * q; sh.push(px, py); P.add(x + px, y + py, va, 760, pr, id); }
    let A = 0; for (let i = 0; i < n; i++) { const j = (i + 1) % n; A += sh[2 * i] * sh[2 * j + 1] - sh[2 * j] * sh[2 * i + 1]; } const l = []; for (let i = 0; i < n; i++) { const j = (i + 1) % n; l.push(Math.hypot(sh[2 * i] - sh[2 * j], sh[2 * i + 1] - sh[2 * j + 1])); }
    this.J.push({ s: st, n, r, sh, A: A / 2, l, c: this.L.cat(this.cnt + Math.floor(this.h0 * 9)), pop: 0, hit: 0, pr, x, y, vx: 0, vy: 760, age: 0, on: 0 }); this.cnt++; this.S.fx('whoosh', .12, x / 500, 1.4);
  }
  update(dt) {
    const { P, S, J, X } = this, H = 7, h = dt / H, t = this.t; P.save(); this.heat = this.cnt / this.max;
    if (this.mode === 0 && t > this.next && this.cnt < this.max) { this.next = t + lerp(1.55, .58, Math.pow(this.cnt / this.max, .7)) * this.paso; this.drop(); }
    for (let s = 0; s < H; s++) {
      const { x, y, vx, vy, n } = P; for (let i = 0; i < n; i++) { if (this.mode === 1) { const f = this.gv * h / 420; vx[i] += x[i] * f; vy[i] += (y[i] - 20) * f; } P.lx[i] = x[i]; P.ly[i] = y[i]; x[i] += vx[i] * h; y[i] += vy[i] * h; }
      for (const o of J) {                               // forma: aristas, área y memoria de forma
        const a = o.s, m = o.n; for (let i = 0; i < m; i++) { const p = a + i, q = a + (i + 1) % m, dx = x[q] - x[p], dy = y[q] - y[p], d = Math.hypot(dx, dy) || 1, k = (d - o.l[i]) / d * .5 * .85; x[p] += dx * k; y[p] += dy * k; x[q] -= dx * k; y[q] -= dy * k; }
        let A = 0, cx = 0, cy = 0; for (let i = 0; i < m; i++) { const p = a + i, q = a + (i + 1) % m; A += x[p] * y[q] - x[q] * y[p]; cx += x[p]; cy += y[p]; } A /= 2; cx /= m; cy /= m; const pr = clamp((o.A - A) / o.A, -.6, .8) * o.r * .10;
        let sa = 0, ca = 0; for (let i = 0; i < m; i++) { const rx = x[a + i] - cx, ry = y[a + i] - cy, u = o.sh[2 * i], v = o.sh[2 * i + 1]; ca += rx * u + ry * v; sa += ry * u - rx * v; } const al = Math.atan2(sa, ca), c = Math.cos(al), sn = Math.sin(al);
        for (let i = 0; i < m; i++) { const p = a + i, i0 = a + (i + m - 1) % m, i1 = a + (i + 1) % m; let nx = y[i1] - y[i0], ny = x[i0] - x[i1], l = Math.hypot(nx, ny) || 1; const u = o.sh[2 * i], v = o.sh[2 * i + 1], gx = cx + u * c - v * sn, gy = cy + u * sn + v * c; x[p] += nx / l * pr + (gx - x[p]) * .012; y[p] += ny / l * pr + (gy - y[p]) * .012; }
        o.x = cx; o.y = cy;
      }
      P.hash(40); P.pairs((i, j) => { if (P.c[i] === P.c[j]) return; const dx = x[j] - x[i], dy = y[j] - y[i], q = P.r[i] + P.r[j], d2 = dx * dx + dy * dy; if (d2 >= q * q || d2 < 1e-6) return; const d = Math.sqrt(d2), k = (q - d) / d * .5; x[i] -= dx * k; y[i] -= dy * k; x[j] += dx * k; y[j] += dy * k; });
      // evita que un cuerpo quede dentro de otro
      if (s % 3 === 0) for (const o of J) for (const q of J) if (o !== q) { const dx = q.x - o.x, dy = q.y - o.y, d = Math.hypot(dx, dy) || 1, m = (o.r + q.r) * .74; if (d < m) { const k = (m - d) / d * .10; for (let i = 0; i < o.n; i++) { x[o.s + i] -= dx * k; y[o.s + i] -= dy * k; } } }
      const F = this.floor; for (let i = 0; i < n; i++) { const r = P.r[i], o = J[P.c[i]]; if (this.mode < 2) { if (x[i] < -X + r) x[i] = -X + r; else if (x[i] > X - r) x[i] = X - r; if (y[i] > F - r) y[i] = F - r; else if (o.on && y[i] < this.top + r) y[i] = this.top + r; } vx[i] = (x[i] - P.lx[i]) / h * .9992; vy[i] = (y[i] - P.ly[i]) / h * .9992; const v = Math.hypot(vx[i], vy[i]); if (v > 3200) { vx[i] *= 3200 / v; vy[i] *= 3200 / v; } }
    }
    // cada cuerpo sale rebotado de las paredes y no se para nunca
    for (const o of J) {
      let u = 0, v = 0, lo = 1e9; for (let i = 0; i < o.n; i++) { u += P.vx[o.s + i]; v += P.vy[o.s + i]; lo = Math.min(lo, P.y[o.s + i]); } u /= o.n; v /= o.n; o.age += dt; if (lo > this.top + o.pr + 2) o.on = 1; const m = o.r * .93; let a = u, b = v; if (this.mode === 0) { if (Math.abs(o.x) > X - m && u * o.x > 0) a = -u; if ((o.y > this.floor - m && v > 0) || (o.on && o.y < this.top + m && v < 0)) b = -v; const s = Math.hypot(a, b), w = 400; if (s < 1) { a = w; } else { const q = 1 + (w / s - 1) * Math.min(1, dt * 4); a *= q; b *= q; } if (!o.on) b = Math.max(b, 300); for (let i = 0; i < o.n; i++) { P.vx[o.s + i] += a - u; P.vy[o.s + i] += b - v; } }
      const golpe = Math.hypot(a - o.vx, b - o.vy); o.vx = a; if (golpe > 260 && t > o.hit && this.mode < 2) { o.hit = t + .5; const u = clamp(1 - (o.r - 60) / 100); S.hit(u * .9, .85, o.x / 500); S.fx('bloop', .55, o.x / 500, lerp(.55, 1.15, u)); o.pop = 1; } o.vy = b; o.pop *= Math.exp(-dt * 6); }
    const fuera = J.some(o => !o.on && o.age > 2.6); if (this.mode === 0 && (this.cnt >= this.max && t > this.next + 1.4 || fuera)) { this.mode = 1; this.q = t; S.fx('riser', .55); }
    if (this.mode === 1) { const u = t - this.q; this.gv = -1800 * smooth(0, .35, u) + 5200 * smooth(.8, 1.05, u); if (u > 1.25) { this.mode = 2; this.q = t; for (const o of J) { const d = Math.hypot(o.x, o.y - 20) || 1, v = 900 + d; for (let i = 0; i < o.n; i++) { P.vx[o.s + i] = o.x / d * v; P.vy[o.s + i] = (o.y - 20) / d * v; } } S.finale(); this.shake(42); this.fl = .3; this.fx.wave(0, 20, 100, 1300, 30, this.L.ink, 1); this.finish(2.4); } }
  }
  render(g) {
    const { P, L, J, X, F } = this, A = g.a, e = this.in(.6), o = this.mode === 2 ? 1 - clamp((this.t - this.q) * 5) : 1; this.cam(g); if (this.fl > 0) { g.flash([1, 1, 1], this.fl); this.fl -= .03 * this.k60; }
    g.box(0, (F - 660) / 2, X * 2 + 10, F + 660, 0, 24, L.pane, L.paneA * e * o); const w = 10; g.rb(); g.rp(-X - 6, lerp(F, -660, e), w, L.ink, o); g.rp(-X - 6, F + 6, w, L.ink, o); g.rp(X + 6, F + 6, w, L.ink, o); g.rp(X + 6, lerp(F, -660, e), w, L.ink, o); g.re(); if (o > 0) g.line(-(X + 6) * e, -660, (X + 6) * e, -660, w, L.ink, o);
    const xs = this.xs || (this.xs = new Float32Array(400)), ys = this.ys || (this.ys = new Float32Array(400));
    for (const q of J) {
      let cx = 0, cy = 0; const m = q.n, X0 = [], Y0 = []; for (let i = 0; i < m; i++) { const x = P.gx(q.s + i, A), y = P.gy(q.s + i, A); X0.push(x); Y0.push(y); cx += x; cy += y; } cx /= m; cy /= m; if (Math.abs(cy) > 1300) continue; let k = 0;
      for (let i = 0; i < m; i++) { const a = (i + m - 1) % m, b = i, c = (i + 1) % m, d = (i + 2) % m; for (let s = 0; s < 4; s++) { const t = s / 4, t2 = t * t, t3 = t2 * t, f0 = -.5 * t3 + t2 - .5 * t, f1 = 1.5 * t3 - 2.5 * t2 + 1, f2 = -1.5 * t3 + 2 * t2 + .5 * t, f3 = .5 * t3 - .5 * t2; let x = X0[a] * f0 + X0[b] * f1 + X0[c] * f2 + X0[d] * f3, y = Y0[a] * f0 + Y0[b] * f1 + Y0[c] * f2 + Y0[d] * f3; const dx = x - cx, dy = y - cy, l = Math.hypot(dx, dy) || 1; xs[k] = x + dx / l * (q.pr - 1.5); ys[k++] = y + dy / l * (q.pr - 1.5); } }
      const c = q.c, hi = mixL(c, [1, 1, 1], .20 + q.pop * .25), lo = mixL(c, L.light ? L.ink : L.bg1, L.light ? .10 : .22); if (L.light) g.put(cx + 6, cy + q.r * .4, q.r * 1.35, q.r * 1.25, 1, 0, 3, q.r, L.ink, .16, 1.5, 0, 0, 0); else g.glow(cx, cy, q.r * 1.9, c, .12 + q.pop * .2);
      g.poly(xs, ys, k, hi, 1, lo, cx - q.r * .16, cy - q.r * .22); g.rb(); for (let i = 0; i < k; i++) g.rp(cx + (xs[i] - cx) * .965, cy + (ys[i] - cy) * .965, 5, mixL(c, [1, 1, 1], .34), .8); g.re(true);
      g.rb(); for (let i = 0; i <= 10; i++) { const j = mod(Math.round(k * (.60 + i / 10 * .15)), k); let b = -1, bd = 1e9; const an = -PI * .78 + i / 10 * .75; const tx = Math.cos(an), ty = Math.sin(an); let best = 0, bv = -1e9; for (let z = 0; z < k; z += 2) { const dx = xs[z] - cx, dy = ys[z] - cy, l = Math.hypot(dx, dy), d = (dx * tx + dy * ty) / l; if (d > bv) { bv = d; best = z; } } g.rp(cx + (xs[best] - cx) * .78, cy + (ys[best] - cy) * .78, q.r * .13 * Math.sin((i + .5) / 11 * PI), [1, 1, 1], .55); } g.re();
    }
    this.fx.draw(g);
  }
};

/* ===== Líquido: chorros de colores que salpican y llenan el recipiente ===== */
SCENES.liquid = class extends Scene {
  init() {
    const { R } = this, z = this.z = lerp(.55, 1, this.tb); this.max = Math.min(2800, Math.round(2300 / z ** 2)); const M = this.max; this.B = new Balls(M); this.h = 34 * z; this.r = 12 * z; this.cnt = 0; this.X = 470; this.F = 690; this.mode = 0; this.top = -640; this.obs = []; const st = this.o('st', () => R.i(0, 3)); this.h0 = R.n(); this.c0 = R.i(0, 8); this.nc = this.o('nc', () => R.i(3, 5));
    if (st === 0) this.obs.push([0, -120, R.r(120, 160)]); else if (st === 1) this.obs.push([-190, -220, R.r(80, 110)], [190, 40, R.r(80, 110)]); else if (st === 2) this.obs.push([-230, -60, 80], [230, -60, 80], [0, -330, 80]); else if (st === 3) { for (let i = 0; i < 3; i++) for (let j = 0; j < 3 + (i % 2); j++) this.obs.push([(j - (2 + (i % 2)) / 2) * 250, -300 + i * 190, 40]); }
    this.jet = R.r(TAU); this.js = R.r(.6, 1.2); this.jets = this.o('jets', () => R.i(1, 2)); this.S1 = 0; this.fl = 0; this.K = new Int32Array(M * 40); this.kn = 0; this.col = new Uint8Array(M); this.lastN = 0; this.C = []; for (let i = 0; i < 8; i++) this.C.push(this.L.cat(i + this.c0)); this.goal = Math.round(R.i(2050, 2300) * M / 2300);
  }
  jx(j) { const t = this.t; return this.jets === 1 ? Math.sin(t * this.js + this.jet) * 240 : (j ? 1 : -1) * (190 + 90 * Math.sin(t * this.js + j * 2)); }
  update(dt) {
    const { B, S, R, X, h: Rk, z } = this, t = this.t; B.save(); this.heat = this.cnt / this.goal; const H = 2, h = dt / H;
    if (this.mode === 0 && this.cnt < this.goal) { const rate = lerp(22, 126, Math.pow(clamp(t / 27), 1.2)) * this.max / 2300; this.S1 += rate * dt; while (this.S1 > 1 && B.n < this.max) { this.S1--; const j = this.cnt % this.jets, x = this.jx(j), i = B.add(x + R.r(-15, 15), -1000 + R.r(-12, 12), R.r(-30, 30), 950, this.r, 0); this.col[i] = (Math.floor(this.cnt / this.goal * this.nc * 1.999) + j) % 8; B.m[i] = 1; B.a[i] = 0; this.cnt++; } }
    for (let s = 0; s < H; s++) {
      const { x, y, vx, vy, n } = B; for (let i = 0; i < n; i++) { if (this.mode === 1) { const f = this.gv * h / 420; vx[i] += x[i] * f; vy[i] += (y[i] - 20) * f; } B.lx[i] = x[i]; B.ly[i] = y[i]; x[i] += vx[i] * h; y[i] += vy[i] * h; }
      B.hash(Rk); const { cols, rows, head: HD, nx: NX, ox, oy, cell } = B, ir = 1 / Rk, near = this.near || (this.near = new Int32Array(200)), nq = this.nq || (this.nq = new Float32Array(200)), nX = this.nX || (this.nX = new Float32Array(200)), nY = this.nY || (this.nY = new Float32Array(200));
      for (let i = 0; i < n; i++) {                      // relajación de doble densidad
        const cx = Math.floor((x[i] - ox) / cell), cy = Math.floor((y[i] - oy) / cell); let p = 0, pn = 0, k = 0;
        for (let b = Math.max(0, cy - 1); b <= Math.min(rows - 1, cy + 1); b++) for (let a = Math.max(0, cx - 1); a <= Math.min(cols - 1, cx + 1); a++) for (let j = HD[b * cols + a]; j >= 0; j = NX[j]) { if (j === i) continue; const dx = x[j] - x[i], dy = y[j] - y[i], d2 = dx * dx + dy * dy; if (d2 >= Rk * Rk || k > 60) continue; const d = Math.sqrt(d2) || .01, q = 1 - d * ir; p += q * q; pn += q * q * q; near[k] = j; nq[k] = q; nX[k] = dx / d; nY[k++] = dy / d; }
        const P1 = (p - 2.1) * (p < 2.1 ? .16 : 1.05), P2 = pn * 3.1; let sx = 0, sy = 0; for (let a = 0; a < k; a++) { const q = nq[a], D = clamp((P1 * q + P2 * q * q) * .5, -3.2, 6.5) * z, j = near[a]; x[j] += nX[a] * D; y[j] += nY[a] * D; sx -= nX[a] * D; sy -= nY[a] * D; } x[i] += sx; y[i] += sy;
        let vX = 0, vY = 0, w = 0; for (let a = 0; a < k; a += 2) { const j = near[a], q = nq[a]; vX += (vx[j] - vx[i]) * q; vY += (vy[j] - vy[i]) * q; w += q; } if (w > 0) { x[i] += vX / w * h * .10; y[i] += vY / w * h * .10; }
      }
      const F = this.F; const q0 = this.mode ? 0 : Math.min(1, h * 2.5); for (let i = 0; i < n; i++) { let bx = 0, by = 0; for (const o of this.obs) { const dx = x[i] - o[0], dy = y[i] - o[1], d = Math.hypot(dx, dy), m = o[2] + 14 * z; if (d < m && this.mode < 2) { x[i] = o[0] + dx / d * m; y[i] = o[1] + dy / d * m; const nx = dx / d, ny = dy / d, v = (vx[i] * nx + vy[i] * ny); if (v < 0) { bx -= 1.8 * v * nx; by -= 1.8 * v * ny; } } } if (this.mode < 2) { const w = 13 * z; if (x[i] < w - X) { x[i] = w - X + R.r(.5); bx += Math.abs(vx[i]) * .8; } if (x[i] > X - w) { x[i] = X - w - R.r(.5); bx -= Math.abs(vx[i]) * .8; } if (y[i] > F - w) { y[i] = F - w - R.r(.5); by -= Math.abs(vy[i]) * .8; } if (B.a[i] && y[i] < this.top + w) { y[i] = this.top + w + R.r(.5); by += Math.abs(vy[i]) * .8; } if (y[i] > this.top + w) B.a[i] = 1; } let ux = (x[i] - B.lx[i]) / h + bx, uy = (y[i] - B.ly[i]) / h + by; if (q0) { const s = Math.hypot(ux, uy), k = s < 1 ? 1 : 1 + (Math.max(260, Math.min(s, 700)) / s - 1) * q0; ux *= k; uy *= k; } vx[i] = clamp(ux, -2400, 2400); vy[i] = clamp(uy, -2400, 2400); }
    }
    if (this.mode === 0 && Math.floor(t * lerp(5, 15, this.heat)) !== Math.floor((t - dt) * lerp(5, 15, this.heat)) && t > .7) { S.hit(R.r(.15, .5) + this.heat * .5, R.r(.3, .6), R.r(-.8, .8)); if (R.chance(.35)) S.fx('bloop', .22, R.r(-.7, .7), R.r(.8, 1.7)); }
    if (this.mode === 0 && this.cnt >= this.goal && t > 29) { this.q = this.q || t; if (t > this.q + 1.3) { this.mode = 1; this.q = t; S.fx('riser', .6); } }
    if (this.mode === 1) { const u = t - this.q; this.gv = -1500 * smooth(0, .25, u) + 5200 * smooth(.5, .75, u); if (u > .8) { this.mode = 2; this.q = t; for (let i = 0; i < B.n; i++) { const d = Math.hypot(B.x[i], B.y[i] - 20) || 1, v = 700 + d * R.r(.8, 1.6); B.vx[i] = B.x[i] / d * v; B.vy[i] = (B.y[i] - 20) / d * v; } S.finale(); this.shake(34); this.fl = .3; this.finish(2.5); } }
    for (let i = B.n - 1; i >= 0; i--) if (Math.abs(B.y[i]) > 1300 || Math.abs(B.x[i]) > 900) { this.col[i] = this.col[B.n - 1]; B.del(i); }
  }
  render(g) {
    const { B, L, X, F } = this, A = g.a, e = this.in(.6), o = this.mode === 2 ? 1 - clamp((this.t - this.q) * 4) : 1; this.cam(g); if (this.fl > 0) { g.flash([1, 1, 1], this.fl); this.fl -= .03 * this.k60; } if (o > 0) g.box(0, (F - 640) / 2, X * 2, F + 640, 0, 24, L.pane, L.paneA * e * o);
    g.to('field'); for (let i = 0; i < B.n; i++) g.kern(B.gx(i, A), B.gy(i, A), 41 * this.z, this.C[this.col[i]], .56); g.to('main'); g.liquid(.50, .03, 1, 1.3);
    for (const [x, y, r] of this.obs) { const k = e * o; g.shadow(x, y, r * k, .25); g.disc(x, y, r * k, mixL(L.ink, L.bg0, L.dark ? .12 : .06), 1); g.ring(x, y, Math.max(0, r * k - 9), 5, mixL(L.ink, L.bg0, .4), .5); }
    if (o > 0) { const w = 10; g.rb(); g.rp(-X - 5, lerp(F, -640, e), w, L.ink, o); g.rp(-X - 5, F + 5, w, L.ink, o); g.rp(X + 5, F + 5, w, L.ink, o); g.rp(X + 5, lerp(F, -640, e), w, L.ink, o); g.re(); const hu = 46; g.line(-(X + 5) * e, -640, (X + 5) * e, -640, w, L.ink, o); for (let j = 0; j < this.jets && !this.mode; j++) g.line(this.jx(j) - hu, -640, this.jx(j) + hu, -640, w + 8, mixL(L.ink, L.bg0, .4), o * e); }
    this.fx.draw(g);
  }
};

/* ===== Arena: granos que rebotan sin gravedad y se pegan en capas hasta que todo revienta ===== */
SCENES.sand = class extends Scene {
  init() {
    const { R, L } = this; const w = this.w = 190, h = this.h = 300; this.cs = 960 / w; this.G = new Uint8Array(w * h); this.D = new Uint8Array(w * h * 4); this.h0 = R.n(); this.mode = 0; this.n = 0; this.flip = 0; this.seed = R.i(1, 1e9); this.r = new RNG(this.seed); this.fr = 0; this.band = R.r(.05, .12); this.sway = R.r(.5, 1.0); this.ph = R.r(TAU); this.sp = this.o('sp', () => R.i(1, 3)); this.fl = 0; this.y0 = -760;
    const G = this.G, wall = (x, y) => { if (x >= 0 && y >= 0 && x < w && y < h) G[y * w + x] = 255; }; this.pal = []; for (let i = 0; i < 250; i++) { const c = L.ramp.cy(this.h0 + i / 250 * R.pick([1])); this.pal.push(c.map(v => clamp(l2s(clamp(v))) * 255)); } const kw = mixL(L.ink, L.bg0, L.dark ? .25 : .1).map(v => l2s(clamp(v)) * 255); this.wc = kw;
    const st = this.o('st', () => R.i(0, 4)); this.st = st; const disc = (cx, cy, r) => { for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) if (x * x + y * y <= r * r) wall(Math.round(cx + x), Math.round(cy + y)); }, ln = (x0, y0, x1, y1, t) => { const m = Math.ceil(Math.hypot(x1 - x0, y1 - y0)) * 2; for (let i = 0; i <= m; i++) disc(lerp(x0, x1, i / m), lerp(y0, y1, i / m), t); };
    if (st === 0) disc(w / 2, 120, 22); else if (st === 1) { for (let r = 0; r < 4; r++) for (let c = 0; c < 4 + (r % 2); c++) disc((c + (r % 2 ? .5 : 1)) * w / (5 - 0) , 78 + r * 38, 5); } else if (st === 2) { ln(26, 80, 84, 108, 2); ln(w - 26, 140, w - 84, 168, 2); ln(26, 200, 84, 228, 2); } else if (st === 3) { for (const [a, b] of [[.5, 90], [.24, 150], [.76, 150], [.5, 210]]) { ln(w * a - 20, b + 16, w * a, b, 1); ln(w * a + 20, b + 16, w * a, b, 1); } }
    { let z = 0; for (const v of G) if (v === 255) z++; this.full = (w * h - z) * .86; } this.V_ = []; this.giro = R.sign() * R.r(.35, .7);
  }
  /* el grano rueda hasta el hueco de al lado con más vecinos: así las capas quedan prietas */
  hueco(x, y) {
    const { w, h, G } = this, oc = (x, y) => x < 0 || y < 0 || x >= w || y >= h ? 1 : G[y * w + x] ? 1 : 0, nv = (x, y) => oc(x - 1, y) + oc(x + 1, y) + oc(x, y - 1) + oc(x, y + 1) + .7 * (oc(x - 1, y - 1) + oc(x + 1, y - 1) + oc(x - 1, y + 1) + oc(x + 1, y + 1)); let m = nv(x, y);
    for (let k = 0; k < 6; k++) { let bx = x, by = y; for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) if ((a || b) && !oc(x + a, y + b)) { const q = nv(x + a, y + b); if (q > m + .01) { m = q; bx = x + a; by = y + b; } } if (bx === x && by === y) break; x = bx; y = by; } return y * w + x;
  }
  update(dt) {
    this.flip ^= 1; const { w, h, G, S } = this, r = this.r, t = this.t; this.heat = this.mode ? 1 : clamp(this.n / this.full);
    if (this.mode === 0) {                               // chorros que giran; cada grano rebota y se pega donde encuentra otros
      const rate = lerp(1.6, 36, Math.pow(clamp(t / 17), 1.5)), T = G, V = this.V_; for (let k = 0; k < this.sp; k++) {
        const m = rate / this.sp, q = Math.floor(m) + (r.n() < m % 1 ? 1 : 0), a = this.ph + k / this.sp * TAU + t * this.giro, ox = w / 2 + Math.cos(t * .7 + this.ph + k) * w * .14, oy = h / 2 + Math.sin(t * .53 + k * 2) * h * .2;
        for (let i = 0; i < q && V.length < 2600; i++) { const b = a + r.g() * .55, X = ox + r.r(-6, 6), Y = oy + r.r(-6, 6); if (X < 1 || Y < 1 || X >= w - 1 || Y >= h - 1) continue; const libre = !T[(Y | 0) * w + (X | 0)]; if (!libre) { if (T[(Y | 0) * w + (X | 0)] !== 255) this.tap = (this.tap || 0) + 1; continue; } V.push({ x: X, y: Y, vx: Math.cos(b), vy: Math.sin(b), n: r.n() < .75 ? 1 + (r.n() < .4 ? 1 : 0) : 0, c: 1 + Math.floor(mod(t * this.band + k * .33 + r.r(-.018, .018), 1) * 249) }); }
      }
      const pasos = 2; for (let i = V.length - 1; i >= 0; i--) {
        const o = V[i]; let fin = 0; for (let s = 0; s < pasos && !fin; s++) {
          const nx = o.x + o.vx, ny = o.y + o.vy, cx = nx | 0, cy = ny | 0, fx = nx < 0 || nx >= w, fy = ny < 0 || ny >= h, v = fx || fy ? 255 : G[cy * w + cx]; if (!v) { o.x = nx; o.y = ny; continue; }
          const dura = v === 255 && !fx && !fy; if (o.n > 0 || dura) { if (!dura) o.n--; const lx = o.x | 0, ly = o.y | 0, bx = fx || (cx !== lx && G[ly * w + cx]), by = fy || (cy !== ly && G[cy * w + lx]); if (bx || !by) o.vx = -o.vx; if (by || !bx) o.vy = -o.vy; const j = r.r(-.35, .35), a = o.vx; o.vx = a - o.vy * j; o.vy += a * j; const l = Math.hypot(o.vx, o.vy) || 1; o.vx /= l; o.vy /= l; }
          else { const p = this.hueco(o.x | 0, o.y | 0); if (!G[p]) { G[p] = o.c; this.n++; } fin = 1; }
        } if (fin) { V[i] = V[V.length - 1]; V.pop(); }
      }
      if (this.n > this.full || this.tap > 260 || t > 32) { this.mode = 1; this.q = t; S.fx('riser', .7); }
    }
    if (this.mode === 1) { const u = t - this.q; this.sh = Math.max(this.sh, 10 * u); if (u > 1.2) { this.mode = 2; this.q2 = t; S.finale(.9); S.fx('shatter', .7); this.shake(46); this.fl = .3; this.V_.length = 0; this.fx.wave(0, this.y0 + h * this.cs / 2, 60, 1300, 34, this.L.ink, 1); this.finish(2.6); } }
    if (this.mode === 2) {                               // la onda sale del centro y lo lanza todo hacia fuera
      const u = (t - this.q2) * 330, u0 = this.u0 || 0, X0 = w / 2, Y0 = h / 2; this.u0 = u; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = y * w + x, v = G[i]; if (!v) continue; const dx = x - X0, dy = y - Y0, d = Math.hypot(dx, dy); if (d >= u) continue; G[i] = 0; if (r.n() < .045 && this.V_.length < 2600) { const s = r.r(700, 1900), l = d || 1; this.V_.push({ x: dx * this.cs, y: this.y0 + y * this.cs, vx: dx / l * s + r.r(-90, 90), vy: dy / l * s + r.r(-90, 90), c: v, k: r.r(6, 14) }); } }
      for (const o of this.V_) { o.x += o.vx * dt; o.y += o.vy * dt; }
    }
    const m = this.mode === 0 ? lerp(4, 15, this.heat) : 11; if (t > .8 && this.mode < 2 && Math.floor(t * m) !== Math.floor((t - dt) * m)) { S.hit(this.mode ? .85 * clamp(this.n / this.full) + r.r(.15) : r.r(.2, .6) + this.heat * .4, r.r(.25, .5), r.r(-.8, .8)); }
  }
  render(g) {
    const { w, h, G, D, L, pal, wc } = this; let j = 0; for (let i = 0; i < w * h; i++, j += 4) { const v = G[i]; if (v === 0) { D[j + 3] = 0; continue; } if (v === 255) { D[j] = wc[0]; D[j + 1] = wc[1]; D[j + 2] = wc[2]; D[j + 3] = 255; continue; } const c = pal[v - 1], q = .86 + ((Math.imul(i, 2654435761) >>> 26) / 64) * .20; D[j] = c[0] * q; D[j + 1] = c[1] * q; D[j + 2] = c[2] * q; D[j + 3] = 255; }
    this.cam(g); const W2 = w * this.cs, H2 = h * this.cs, cy = this.y0 + H2 / 2, e = this.in(.6), sy = Math.cos(this.t * 73) * this.sh * .6; g.box(0, cy, W2 + 6, H2 + 6, 0, 10, L.pane, L.paneA * e * (this.mode === 2 ? 1 - clamp((this.t - this.q2) * 5) : 1)); g.grid(D, w, h, 0, cy + sy, W2, H2, { edge: L.dark ? .5 : .28 });
    const X = W2 / 2 + 5, T = cy - H2 / 2 - 5, B = cy + H2 / 2 + 5, o = this.mode === 2 ? 1 - clamp((this.t - this.q2) * 5) : 1; if (this.fl > 0) { g.flash([1, 1, 1], this.fl); this.fl -= .03 * this.k60; }
    if (o > 0) for (const [x0, y0, x1, y1] of [[-X, lerp(B, T, e), -X, B], [X, lerp(B, T, e), X, B], [-X * e, B, X * e, B], [-X * e, T, X * e, T]]) g.line(x0, y0, x1, y1, 10, L.ink, o); const q = v => { const c = this.col3 || (this.col3 = pal.map(p => p.map(v => s2l(v / 255)))); return c[(v === 255 ? 1 : v) - 1]; };
    if (this.mode === 2) { for (const v of this.V_) if (Math.abs(v.y) < 1050) g.box(v.x, v.y, v.k, v.k, v.x * .01, 2, q(v.c), 1); } else for (const v of this.V_) g.disc((v.x - w / 2) * this.cs, this.y0 + v.y * this.cs, 5, mixL(q(v.c), [1, 1, 1], L.light ? 0 : .25), 1); this.fx.draw(g);
  }
};

/* ===== Territorio: cada color conquista casillas hasta que uno lo cubre todo ===== */
SCENES.territory = class extends Scene {
  init() {
    const { R, L } = this; this.K = this.o('K', () => R.pick([2, 2, 3, 4, 4, 5])); const cols = this.cols = this.o('cols', () => R.pick([18, 20, 24])); this.cs = 1000 / cols; const rows = this.rows = Math.round(1560 / this.cs); this.shape = this.o('shape', () => R.i(0, 2)); this.G = new Uint8Array(cols * rows); this.A = new Float32Array(cols * rows).fill(9); this.x0 = -cols * this.cs / 2; this.y0 = -rows * this.cs / 2 - 20; const cs = this.cs;
    const c = R.shuffle(L.stops.slice()); this.C = c.slice(0, this.K); while (this.C.length < this.K) this.C.push(mix(c[0], [1, 1, 1], .5)); if (this.K === 2 && L.dark) { this.C = [c[0], c[Math.min(2, c.length - 1)]]; } this.B = new Balls(160); this.cnt = new Int32Array(this.K); this.win = R.i(0, this.K - 1); this.fl = 0; this.mode = 0; this.rb = Math.max(20, cs * .44) * this.tb; const a0 = R.r(TAU), dirx = R.chance(.5);
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) { let k; if (this.K === 2) k = dirx ? (x < cols / 2 ? 0 : 1) : (y < rows / 2 ? 0 : 1); else if (this.K === 4) k = (x < cols / 2 ? 0 : 1) + (y < rows / 2 ? 0 : 2); else k = Math.floor(mod(Math.atan2((y - rows / 2 + .5) * cols / rows, x - cols / 2 + .5) + a0, TAU) / TAU * this.K); this.G[y * cols + x] = k; this.cnt[k]++; }
    const cx = new Float64Array(this.K), cy = new Float64Array(this.K); for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) { const k = this.G[y * cols + x]; cx[k] += x; cy[k] += y; } for (let k = 0; k < this.K; k++) this.ball(this.x0 + (cx[k] / this.cnt[k] + .5) * cs, this.y0 + (cy[k] / this.cnt[k] + .5) * cs, k); this.v = 620; this.lead = R.i(0, this.K - 1); this.spT = 2.6; this.tot = cols * rows;
  }
  ball(x, y, k) { const a = this.R.r(TAU) , v = 620, q = Math.abs(Math.sin(2 * a)) < .35 ? a + .4 : a; const i = this.B.add(x, y, Math.cos(q) * v, Math.sin(q) * v, this.rb, k); if (i >= 0) this.B.a[i] = 0; }
  update(dt) {
    const { B, G, A, cols, rows, cs, x0, y0, S, R } = this, H = 3, h = dt / H, t = this.t; B.save(); for (let i = 0; i < A.length; i++) A[i] += dt; this.heat = clamp(t / 29); const dom = smooth(14, 28, t); this.v = lerp(700, 1350, this.heat);
    if (this.mode === 0 && t > this.spT) { this.spT = t + lerp(2.6, .9, this.heat); const m = new Int32Array(this.K); for (let i = 0; i < B.n; i++) m[B.c[i]]++; for (let k = 0; k < this.K; k++) if (this.cnt[k] > 0) { const n = k === this.win && t > 17 ? 2 : (t > 22 ? 0 : 1); for (let j = 0; j < n && B.n < 60; j++) { let s = -1; for (let i = 0; i < B.n; i++) if (B.c[i] === k) { s = i; if (R.chance(.5)) break; } if (s >= 0) { this.ball(B.x[s], B.y[s], k); this.fx.wave(B.x[s], B.y[s], 10, 90, 9, mixL(this.C[k], [1, 1, 1], .5), .5); } } } S.fx('pop', .5); S.step(Math.floor(t * .8), .6); }
    for (let s = 0; s < H; s++) for (let i = 0; i < B.n; i++) {
      const k = B.c[i], v = this.v * (k === this.win ? 1 + .25 * dom : 1 - .18 * dom), sp = Math.hypot(B.vx[i], B.vy[i]) || 1; B.vx[i] *= v / sp; B.vy[i] *= v / sp; const reach = k === this.win ? 1 + dom * 1.9 : 1;
      for (const ax of [0, 1]) {
        if (ax) B.y[i] += B.vy[i] * h; else B.x[i] += B.vx[i] * h; const r = this.rb; let hit = 0; const X = B.x[i], Y = B.y[i];
        if (!ax && (X < x0 + r || X > x0 + cols * cs - r)) { B.x[i] = clamp(X, x0 + r, x0 + cols * cs - r); hit = 2; } if (ax && (Y < y0 + r || Y > y0 + rows * cs - r)) { B.y[i] = clamp(Y, y0 + r, y0 + rows * cs - r); hit = 2; }
        if (!hit) { const s1 = Math.sign(ax ? B.vy[i] : B.vx[i]); for (const o of [-.6, .6, 0]) { const px = ax ? X + o * r : X + s1 * r, py = ax ? Y + s1 * r : Y + o * r, cx = Math.floor((px - x0) / cs), cy = Math.floor((py - y0) / cs); if (cx < 0 || cy < 0 || cx >= cols || cy >= rows) continue; const q = cy * cols + cx; if (G[q] !== k) { this.take(cx, cy, k); hit = 1; } } if (hit && reach > 1.3) { const rr = Math.floor(reach - .3), cx = Math.floor((X - x0) / cs), cy = Math.floor((Y - y0) / cs); for (let a = -rr - 1; a <= rr + 1; a++) for (let b = -rr - 1; b <= rr + 1; b++) if (a * a + b * b <= (rr + .6) ** 2 && cx + a >= 0 && cy + b >= 0 && cx + a < cols && cy + b < rows && G[(cy + b) * cols + cx + a] !== k && R.chance(.35)) this.take(cx + a, cy + b, k); } }
        if (hit) { if (ax) { B.vy[i] *= -1; B.y[i] += B.vy[i] * h; } else { B.vx[i] *= -1; B.x[i] += B.vx[i] * h; } const j = R.r(-.05, .05), a = B.vx[i]; B.vx[i] -= B.vy[i] * j; B.vy[i] += a * j; if (Math.abs(B.vy[i]) < v * .16) B.vy[i] = v * .2 * (B.vy[i] < 0 ? -1 : 1); if (Math.abs(B.vx[i]) < v * .16) B.vx[i] = v * .2 * (B.vx[i] < 0 ? -1 : 1); B.b[i] = 1; if (hit === 1) S.hit((k + .5) / this.K * .7 + R.r(.3), .42, X / 500); }
      }
      if (this.cnt[k] === 0 || (k !== this.win && t > 31 && R.chance(.0012))) B.b[i] = -5;
    }
    for (let i = B.n - 1; i >= 0; i--) { if (B.b[i] === -5) { this.fx.burst(B.x[i], B.y[i], 22, 620, 9, mixL(this.C[B.c[i]], [1, 1, 1], .3), .8); S.fx('pop', .8, B.x[i] / 500, .7); B.del(i); continue; } if (B.b[i] > 0) B.b[i] -= dt * 5; }
    if (!this.mode && this.cnt[this.win] >= this.tot) { this.mode = 1; this.q = t; S.finale(); this.shake(36); this.fl = .35; this.finish(3); const cx = B.n ? B.x[0] : 0, cy = B.n ? B.y[0] : 0; this.wx = cx; this.wy = cy; this.fx.wave(cx, cy, 20, 1700, 40, [1, 1, 1], 1.3); }
  }
  take(x, y, k) { const q = y * this.cols + x; this.cnt[this.G[q]]--; this.cnt[k]++; this.G[q] = k; this.A[q] = 0; }
  render(g) {
    const { B, G, A, cols, rows, cs, x0, y0, L, C, shape } = this; this.cam(g); if (this.fl > 0) { g.flash([1, 1, 1], this.fl); this.fl -= .03 * this.k60; } const gap = shape === 1 ? 0 : 3, u = this.mode ? this.t - this.q : 0;
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) { const q = y * cols + x, e = backOut((this.t * 1.7 - (x + y) / (cols + rows) * .5) / .45); if (e <= 0) continue; const a = A[q], p = Math.exp(-a * 7), X = x0 + (x + .5) * cs, Y = y0 + (y + .5) * cs; let s = e * (1 + .30 * p * Math.cos(a * 16)); if (this.mode) { const d = Math.hypot(X - this.wx, Y - this.wy) / 1500, v = u - .2 - d; if (v > 0) s *= 1 + .22 * Math.exp(-v * 5) * Math.sin(v * 18); const w = u - 1.5 - d * .8; if (w > 0) s *= 1 - easeIn(w / .5); } const c0 = C[G[q]], c = mixL(L.dark ? mul(c0, .74) : c0, [1, 1, 1], .55 * p + (this.mode ? .25 * Math.max(0, Math.exp(-((u - .2 - Math.hypot(X - this.wx, Y - this.wy) / 1500) ** 2) * 60)) : 0)); if (s < .02) continue; if (shape === 2) g.disc(X, Y, cs * .46 * s, c, 1); else g.box(X, Y, (cs - gap + (shape === 1 ? .8 : 0)) * s, (cs - gap + (shape === 1 ? .8 : 0)) * s, 0, shape === 1 ? 0 : cs * .22, c, 1); }
    const Af = g.a; for (let i = 0; i < B.n; i++) { const x = B.gx(i, Af), y = B.gy(i, Af), k = B.c[i], r = this.rb * (1 + Math.max(0, B.b[i]) * .22) * this.in(.5, .3) * (this.mode ? Math.max(0, 1 - Math.max(0, u - 1.3) * 3) : 1), c = mixL(C[k], L.light || L.mid ? [1, 1, 1] : [1, 1, 1], .72); g.put(x, y + 5, r * 1.6, r * 1.6, 1, 0, 3, r, [0, 0, 0], .38, 1.6, 0, 0, 0); g.glow(x, y, r * 3, C[k], .25); g.disc(x, y, r, c, 1); g.ring(x, y, r * .72, r * .2, mixL(C[k], [0, 0, 0], .35), .9); } this.fx.draw(g);
  }
};

/* ===== Mitosis: una célula se divide y se divide hasta llenarlo todo ===== */
SCENES.mitosis = class extends Scene {
  init() {
    const { R } = this; this.max = Math.min(700, Math.round(this.o('max', () => R.i(230, 300)) / this.tb ** 2)); this.B = new Balls(this.max + 40); this.h0 = R.n(); this.hs = R.r(.03, .08) * R.sign(); this.B.add(0, -20, 0, 0, 105, this.h0); this.B.m[0] = 1; this.T = R.r(29, 33); this.mode = 0; this.fl = 0; this.shape = this.o('shape', () => R.i(0, 1)); this.r0 = 105; this.r1 = Math.sqrt((this.shape ? PI * 500 ** 2 : 1010 * 1500) * .98 / (PI * this.max)) * 1.32; this.cell = R.i(0, 2); this.rot = R.r(-.05, .05);
    this.px_ = new Float32Array(200); this.py_ = new Float32Array(200); this.qx = new Float32Array(200); this.qy = new Float32Array(200);
  }
  update(dt) {
    const { B, S, R } = this, t = this.t; B.save(); this.heat = Math.log(B.n) / Math.log(this.max); const goal = Math.pow(this.max, Math.pow(clamp((t - .35) / this.T), .82)), want = lerp(this.r0, this.r1, Math.pow(clamp(Math.log(B.n) / Math.log(this.max)), .85));
    if (!this.mode) { let g = 0; while (B.n < Math.floor(goal) && B.n < this.max && g++ < 5) { let b = 0, bs = -1; for (let k = 0; k < Math.min(14, B.n); k++) { const i = B.n < 14 ? k : R.i(0, B.n - 1), s = B.a[i] + R.r(.3); if (s > bs) { bs = s; b = i; } } this.split(b); } }
    for (let i = 0; i < B.n; i++) { B.a[i] += dt; if (B.b[i] > 0) B.b[i] -= dt * 1.9; const w = want * (.86 + .28 * mod(i * .618, 1)); B.r[i] += (w - B.r[i]) * Math.min(1, dt * 4.2); }
    const H = 3; for (let s = 0; s < H; s++) {
      B.hash(want * 2.4); const { x, y, r } = B; B.pairs((i, j) => { const dx = x[j] - x[i], dy = y[j] - y[i], d = Math.hypot(dx, dy) || .01, q = (r[i] + r[j]) * .90; if (d >= q) return; const k = (q - d) / d * .5 * .17; x[i] -= dx * k; y[i] -= dy * k; x[j] += dx * k; y[j] += dy * k; });
      for (let i = 0; i < B.n; i++) { x[i] *= 1 - .0011; y[i] = (y[i] + 20) * (1 - .0011) - 20; const m = r[i] * .62; if (this.shape) { const d = Math.hypot(x[i], y[i] + 20), l = 505 - m; if (d > l) { x[i] *= l / d; y[i] = (y[i] + 20) * l / d - 20; } } else { x[i] = clamp(x[i], -510 + m, 510 - m); y[i] = clamp(y[i], -770 + m, 730 - m); } }
    }
    const w = .9 + Math.sin(t * .7) * .5; for (let i = 0; i < B.n; i++) { B.x[i] += Math.sin(t * 1.3 + i * 2.4) * 7 * dt * w; B.y[i] += Math.cos(t * 1.1 + i * 1.7) * 7 * dt * w; }
    if (!this.mode && B.n >= this.max && t > this.T + 1.4) { this.mode = 1; this.q = t; S.fx('whoosh', .6); } if (this.mode === 1) { const u = t - this.q, f = Math.floor(u * 12); if (f !== Math.floor((u - dt) * 12) && u < 1.3) S.step(f + 3, .55, Math.sin(f)); if (u > 1.5) { this.mode = 2; this.q = t; S.fx('riser', .6); } }
    if (this.mode === 2) { const u = t - this.q, k = easeIn(u / 1.15); for (let i = 0; i < B.n; i++) { B.x[i] *= 1 - k * .16; B.y[i] = (B.y[i] + 20) * (1 - k * .16) - 20; } if (u > 1.2) { this.mode = 3; this.q = t; S.finale(); this.shake(30); this.fl = .35; this.fx.wave(0, -20, 30, 1200, 34, this.L.ink, 1); this.fx.burst(0, -20, 70, 1100, 11, i => this.L.ramp.cy(this.h0 + i / 70), 1.4); this.finish(2.1); } }
  }
  split(i) { const { B, R, S } = this, a = R.r(TAU), q = B.r[i], c = B.c[i]; const j = B.add(B.x[i] + Math.cos(a) * 3, B.y[i] + Math.sin(a) * 3, 0, 0, q * .80, c + this.hs * R.r(.3, 1.5)); if (j < 0) return; B.x[i] -= Math.cos(a) * 3; B.y[i] -= Math.sin(a) * 3; B.c[i] = c - this.hs * R.r(.1, .8); B.r[i] = q * .80; B.a[i] = B.a[j] = 0; B.b[i] = B.b[j] = 1; const u = clamp(1 - q / this.r0); S.hit(.15 + u * .8, .7 - u * .25, B.x[i] / 500); S.fx('pop', .5 - u * .25, B.x[i] / 500, .6 + u * .9, .05); }
  render(g) {
    const { B, L, px_: P, py_: Q, qx, qy } = this, A = g.a; this.cam(g, 0, 0, 1, this.rot * Math.sin(this.t * .2)); if (this.fl > 0) { g.flash([1, 1, 1], this.fl); this.fl -= .03 * this.k60; } if (this.mode === 3) { const u = this.t - this.q, r = lerp(150, 105, easeOut(u * 3)); g.glow(0, -20, 330, L.ramp.cy(this.h0), .4); g.ball(0, -20, r * (1 + Math.sin(u * 22) * .1 * Math.exp(-u * 4)), L.ramp.cy(this.h0)); g.disc(0, -20, r * .36, mixL(L.ramp.cy(this.h0), L.light ? L.ink : [1, 1, 1], .3), .6); this.fx.draw(g); return; }
    const mr = Math.max(...B.r.subarray(0, B.n)); B.hash(mr * 2 + 2); const { cols, rows, head: HD, nx: NX, ox, oy, cell } = B, M = 30, wv = this.mode === 1 ? (this.t - this.q) * 900 : -1, gap = lerp(7, 4.4, this.heat);
    for (let i = 0; i < B.n; i++) {
      const x = B.gx(i, A), y = B.gy(i, A), r = B.r[i] * 1.03; for (let k = 0; k < M; k++) { const a = k / M * TAU, w = 1 + .018 * Math.sin(a * 3 + this.t * 2.2 + i); P[k] = Math.cos(a) * r * w; Q[k] = Math.sin(a) * r * w; } let n = M; const cx = Math.floor((B.x[i] - ox) / cell), cy = Math.floor((B.y[i] - oy) / cell); let pa = P, pb = Q, qa = qx, qb = qy;
      for (let b = Math.max(0, cy - 1); b <= Math.min(rows - 1, cy + 1); b++) for (let a = Math.max(0, cx - 1); a <= Math.min(cols - 1, cx + 1); a++) for (let j = HD[b * cols + a]; j >= 0; j = NX[j]) {
        if (j === i) continue; let dx = B.gx(j, A) - x, dy = B.gy(j, A) - y; const d = Math.hypot(dx, dy) || .01, r2 = B.r[j] * 1.03; if (d > r + r2) continue; dx /= d; dy /= d; const lim = (d * d + r * r - r2 * r2) / (2 * d) - gap / 2 * smooth(0, r * .35, r + r2 - d); let m = 0;
        for (let k = 0; k < n; k++) { const k2 = (k + 1) % n, u = pa[k] * dx + pb[k] * dy - lim, v = pa[k2] * dx + pb[k2] * dy - lim; if (u <= 0) { qa[m] = pa[k]; qb[m++] = pb[k]; } if (u * v < 0) { const s = u / (u - v); qa[m] = pa[k] + (pa[k2] - pa[k]) * s; qb[m++] = pb[k] + (pb[k2] - pb[k]) * s; } } n = m; let z = pa; pa = qa; qa = z; z = pb; pb = qb; qb = z; if (n < 3) break;
      }
      if (n < 3) continue; for (let it = 0; it < 2; it++) { let m = 0; for (let k = 0; k < n; k++) { const k2 = (k + 1) % n; qa[m] = pa[k] * .75 + pa[k2] * .25; qb[m++] = pb[k] * .75 + pb[k2] * .25; qa[m] = pa[k] * .25 + pa[k2] * .75; qb[m++] = pb[k] * .25 + pb[k2] * .75; } n = m; let z = pa; pa = qa; qa = z; z = pb; pb = qb; qb = z; if (n > 95) break; }
      let sx = 0, sy = 0; for (let k = 0; k < n; k++) { sx += pa[k]; sy += pb[k]; pa[k] += x; pb[k] += y; } sx = x + sx / n; sy = y + sy / n; const wa = wv > 0 ? Math.exp(-(((Math.hypot(x, y + 20) - wv) / 90) ** 2)) : 0, b = Math.max(0, B.b[i]), c = L.ramp.cy(B.c[i] + (wv > Math.hypot(x, y + 20) ? .35 : 0)), hi = mixL(c, [1, 1, 1], .16 + b * .30 + wa * .6), lo = mixL(c, L.light ? [1, 1, 1] : L.bg1, L.light ? .05 : .22); if (B.n < 60) g.glow(x, y, r * 2, c, .14);
      g.poly(pa, pb, n, hi, 1, mixL(lo, [1, 1, 1], wa * .5), sx, sy); const nr = r * .27 * (1 - b * .4), nc = this.cell === 1 ? mixL(c, [1, 1, 1], .55) : mixL(c, L.light ? L.ink : L.bg1, .55); if (b > .45 && B.a[i] < .4) continue; g.disc(sx, sy, nr, nc, .85); if (this.cell === 2) g.disc(sx - nr * .3, sy - nr * .3, nr * .35, [1, 1, 1], .7);
    }
    this.fx.draw(g);
  }
};
