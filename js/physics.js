/* physics.js: bolas con choques, borde elástico, partículas y la clase base de escena. */
'use strict';

class Balls {
  constructor(max) {
    this.max = max; this.n = 0;
    for (const k of ['x', 'y', 'vx', 'vy', 'r', 'c', 'px', 'py', 'lx', 'ly', 'a', 'b', 'm', 'kt']) this[k] = new Float32Array(max);
    this.nx = new Int32Array(max); this.head = new Int32Array(60000);
  }
  add(x, y, vx = 0, vy = 0, r = 10, c = 0) {
    if (this.n >= this.max) return -1; const i = this.n++;
    this.x[i] = this.px[i] = this.lx[i] = x; this.y[i] = this.py[i] = this.ly[i] = y; this.vx[i] = vx; this.vy[i] = vy; this.r[i] = r; this.c[i] = c; this.a[i] = this.b[i] = this.kt[i] = 0; this.m[i] = 1; return i;
  }
  del(i) { const j = --this.n; if (i !== j) for (const k of ['x', 'y', 'vx', 'vy', 'r', 'c', 'px', 'py', 'lx', 'ly', 'a', 'b', 'm', 'kt']) this[k][i] = this[k][j]; }
  save() { this.px.set(this.x.subarray(0, this.n)); this.py.set(this.y.subarray(0, this.n)); }
  /* las lleva poco a poco a la rapidez v, sin cambiarles el rumbo; k: cuánto en este paso */
  ritmo(v, k = .1) { const { vx, vy, n } = this; for (let i = 0; i < n; i++) { const s = Math.hypot(vx[i], vy[i]); if (s < 1) { const a = i * 2.4; vx[i] = Math.cos(a) * v * k; vy[i] = Math.sin(a) * v * k; continue; } const q = 1 + (v / s - 1) * k; vx[i] *= q; vy[i] *= q; } }
  gx(i, a) { return this.px[i] + (this.x[i] - this.px[i]) * a; }
  gy(i, a) { return this.py[i] + (this.y[i] - this.py[i]) * a; }
  /* sin gravedad en ningún modo: van en línea recta hasta que chocan */
  move(h) { const { x, y, vx, vy, n } = this; for (let i = 0; i < n; i++) { x[i] += vx[i] * h; y[i] += vy[i] * h; } }
  hash(cell) {
    const { x, y, n, nx } = this; let a = 1e9, b = 1e9, c = -1e9, d = -1e9; for (let i = 0; i < n; i++) { if (x[i] < a) a = x[i]; if (x[i] > c) c = x[i]; if (y[i] < b) b = y[i]; if (y[i] > d) d = y[i]; }
    if (!n) { this.cols = this.rows = 0; return; } a = Math.max(a, -4e4); b = Math.max(b, -4e5);
    let cols = Math.floor((c - a) / cell) + 1, rows = Math.floor((d - b) / cell) + 1; while (cols * rows > this.head.length) { cell *= 1.5; cols = Math.floor((c - a) / cell) + 1; rows = Math.floor((d - b) / cell) + 1; }
    this.cols = cols; this.rows = rows; this.cell = cell; this.ox = a; this.oy = b; const H = this.head; H.fill(-1, 0, cols * rows);
    for (let i = n - 1; i >= 0; i--) { const k = Math.floor((y[i] - b) / cell) * cols + Math.floor((x[i] - a) / cell); nx[i] = H[k]; H[k] = i; }
  }
  /* recorre parejas cercanas una sola vez */
  pairs(f) {
    const { cols, rows, head: H, nx: N } = this;
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      let i = H[r * cols + c]; while (i >= 0) {
        for (let j = N[i]; j >= 0; j = N[j]) f(i, j);
        if (c + 1 < cols) for (let j = H[r * cols + c + 1]; j >= 0; j = N[j]) f(i, j);
        if (r + 1 < rows) { const q = (r + 1) * cols + c; if (c > 0) for (let j = H[q - 1]; j >= 0; j = N[j]) f(i, j); for (let j = H[q]; j >= 0; j = N[j]) f(i, j); if (c + 1 < cols) for (let j = H[q + 1]; j >= 0; j = N[j]) f(i, j); }
        i = N[i];
      }
    }
  }
  collide(e, k = 1, cb, maxR) {
    const { x, y, vx, vy, r, m } = this; if (!maxR) { maxR = 0; for (let i = 0; i < this.n; i++) if (r[i] > maxR) maxR = r[i]; } this.hash(maxR * 2 + .5);
    this.pairs((i, j) => {
      const dx = x[j] - x[i], dy = y[j] - y[i], R = r[i] + r[j], q = dx * dx + dy * dy; if (q >= R * R || q < 1e-9) return;
      const d = Math.sqrt(q), ux = dx / d, uy = dy / d, wi = 1 / (r[i] * r[i] * m[i]), wj = 1 / (r[j] * r[j] * m[j]), s = 1 / (wi + wj), p = (R - d) * k * s;
      x[i] -= ux * p * wi; y[i] -= uy * p * wi; x[j] += ux * p * wj; y[j] += uy * p * wj;
      const v = (vx[j] - vx[i]) * ux + (vy[j] - vy[i]) * uy; if (v < 0) { const J = -(1 + (v > -45 ? 0 : e)) * v * s; vx[i] -= ux * J * wi; vy[i] -= uy * J * wi; vx[j] += ux * J * wj; vy[j] += uy * J * wj; if (cb) cb(i, j, -v, ux, uy); }
    });
  }
}

/* aro o polígono que vibra al recibir golpes */
class Rim {
  constructor(R, sides = 0, n = 160) { this.R = R; this.s = sides; this.n = n; this.u = new Float32Array(n); this.v = new Float32Array(n); this.rot = 0; this.w = 0; }
  hit(ang, p) { const c = (ang - this.rot) / TAU * this.n, k = 7; for (let i = -k; i <= k; i++) { const j = mod(Math.round(c) + i, this.n); this.v[j] += p * Math.exp(-i * i / 14); } }
  step(dt) { this.rot += this.w * dt; const { u, v, n } = this; for (let i = 0; i < n; i++) { const a = u[(i + n - 1) % n], b = u[(i + 1) % n]; v[i] += ((a + b - 2 * u[i]) * 5200 - u[i] * 420 - v[i] * 5.5) * dt; } for (let i = 0; i < n; i++) u[i] = clamp(u[i] + v[i] * dt, -40, 40); }
  rad(a) { if (!this.s) return this.R; const k = PI / this.s, t = mod(a, 2 * k) - k; return this.R * Math.cos(k) / Math.cos(t); }
  draw(g, x, y, w, c, a = 1, hot, sc = 1) {
    const N = this.s ? this.n * 2 : this.n; g.rb();
    for (let i = 0; i < N; i++) { const f = i / N, t = f * TAU, q = f * this.n, j = Math.floor(q), d = lerp(this.u[j % this.n], this.u[(j + 1) % this.n], q - j), R = (this.rad(t) + d) * sc, k = t + this.rot; g.rp(x + Math.cos(k) * R, y + Math.sin(k) * R, w * (1 + Math.min(1.2, Math.abs(d) * .06)), hot ? mixL(c, hot, clamp(Math.abs(d) * .09)) : c, a); }
    g.re(true);
  }
}

/* chispas, trozos y ondas */
class FX {
  constructor(rng, m = 1) { this.R = rng; this.m = m; this.l = []; this.free = []; }
  /* off: no se dibuja ninguna */
  add(k, x, y, vx, vy, w, h, ang, va, c, life, g = 0, drag = 0) { if (this.off || this.l.length > 2600) return; const o = this.free.pop() || {}; o.k = k; o.x = x; o.y = y; o.vx = vx; o.vy = vy; o.w = w; o.h = h; o.a = ang; o.va = va; o.c = c; o.t = 0; o.l = life; o.d = drag; this.l.push(o); return o; }
  spark(x, y, sp, r, c, life = .6, g = 0, drag = 2.5) { const a = this.R.r(TAU), v = sp * Math.sqrt(this.R.n()); this.add(0, x, y, Math.cos(a) * v, Math.sin(a) * v, r, r, 0, 0, c, life * this.R.r(.6, 1.2), g, drag); }
  burst(x, y, n, sp, r, c, life, g, drag) { n = Math.round(n * this.m); for (let i = 0; i < n; i++) this.spark(x, y, sp, r * this.R.r(.5, 1.2), typeof c === 'function' ? c(i) : c, life, g, drag); }
  shard(x, y, vx, vy, w, h, c, life = 1, g = 900) { if (this.m < 1 && this.R.n() > this.m) return; this.add(1, x, y, vx, vy, w, h, this.R.r(TAU), this.R.r(-9, 9), c, life, g, .4); }
  wave(x, y, r0, r1, w, c, life = .6) { this.add(2, x, y, 0, 0, r0, r1, w, 0, c, life); }
  step(dt) { const l = this.l; for (let i = l.length - 1; i >= 0; i--) { const o = l[i]; o.t += dt; if (o.t >= o.l) { this.free.push(o); l[i] = l[l.length - 1]; l.pop(); continue; } if (o.k < 2) { const k = o.d ? Math.exp(-o.d * dt) : 1; o.vx *= k; o.vy *= k; o.x += o.vx * dt; o.y += o.vy * dt; o.a += o.va * dt; } } }
  draw(g) {
    for (const o of this.l) {
      const q = o.t / o.l; if (o.k === 0) { const r = o.w * (1 - q * q); g.disc(o.x, o.y, r, o.c, 1); if (o.w > 3) g.glow(o.x, o.y, r * 4, o.c, .22 * (1 - q)); }
      else if (o.k === 1) g.box(o.x, o.y, o.w * (1 - q * .5), o.h * (1 - q * .5), o.a, 2, o.c, 1 - q * q);
      else { const e = easeOut(q); g.ring(o.x, o.y, lerp(o.w, o.h, e), o.a * (1 - q), o.c, (1 - q) * .9, g.look.dark ? .6 : 0); }
    }
  }
}

/* ---------- base de todas las animaciones ---------- */
const SCENES = {};
class Scene {
  constructor(o) { this.R = o.rng; this.L = o.look; this.S = o.snd; this.O = o.opt || {}; this.kSh = o.shake ?? 1; this.tb = o.tam || 1; this.t = 0; this.done = false; this.fx = new FX(new RNG(o.rng.i(1, 1e9)), o.parts ?? 1); this.sh = 0; this.endT = 1e9; this.fadeT = .7; this.slow = 1; this.heat = 0; this.init(); }
  step(dt) { this.t += dt; this.S.t = this.t; this.sh *= Math.exp(-dt * 7); this.update(dt * this.slow); this.fx.step(dt * this.slow); this.S.pad(this.t > this.endT - 1 ? 0 : .22 + .78 * clamp(this.heat)); if (this.t > 100) this.finish(1); if (this.t >= this.endT) this.done = true; }
  /* fd: segundos de animación desde el dibujo anterior; k60: lo mismo en fotogramas de 60 por segundo */
  draw(g) { const t = this.t - DT * (1 - g.a); this.fd = clamp(t - (this.ld ?? t - 1 / 60), 0, .15); this.ld = t; this.k60 = this.fd * 60; this.render(g); g.out = smooth(this.endT - this.fadeT, this.endT - .02, this.t); }
  finish(d) { if (this.endT > 1e8) this.endT = this.t + d; }
  shake(k) { this.sh = Math.min(60, Math.max(this.sh, k * this.kSh)); }
  /* ajuste k: el que fijó la persona o uno al azar (el azar se gasta siempre, para no cambiar el resto) */
  o(k, f) { const r = f(), v = this.O[k]; return v === undefined || v === null ? r : v; }
  cam(g, x = 0, y = 0, z = 1, r = 0) { const s = this.sh, t = this.t * 43; this.camB = [x, y, z, r]; this.camX = Math.sin(t * 1.3) * s * .6; this.camY = Math.cos(t * 1.71) * s * .6; g.cam(x + this.camX, y + this.camY, z, r + Math.sin(t) * s * .00025); }
  /* estela: f dibuja lo nuevo sin el temblor de cámara; tau es lo que tarda en apagarse */
  trail(g, tau, f, a, add, max = true) { const c = this.camB; g.fade('trail', Math.exp(-this.fd / tau)); g.to('trail', max); g.cam(...c); f(); g.to('main'); this.cam(g, ...c); g.blit('trail', a, add, 0, 1, -this.camX * c[2], -this.camY * c[2]); }
  in(d = .5, at = 0) { return easeOut((this.t - at) / d); }
  /* estela de bolas en la capa 'trail'. Cuantas más bolas, más corta, fina y tenue, para que se distinga cada una:
     k va de 0 (una bola) a 1 (64 o más) */
  tails(g, B, tau, w = 1.7, a = .5, n = B.n) {
    const L = this.L, A = g.a, k = clamp(Math.log2(Math.max(1, n)) / 6); tau *= lerp(.8, .45, k); a *= lerp(.85, .5, k); w *= lerp(1, .8, k);
    this.trail(g, tau, () => { for (let i = 0; i < n; i++) { const x = B.gx(i, A), y = B.gy(i, A); g.seg(B.lx[i], B.ly[i], x, y, B.r[i] * w, L.ramp.cy(B.c[i]), a, L.dark ? .55 : 0); B.lx[i] = x; B.ly[i] = y; } }, L.dark ? .8 : .55, L.dark ? .5 : 0);
  }
}
