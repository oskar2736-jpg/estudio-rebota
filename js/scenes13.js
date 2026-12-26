/* scenes13.js: apartado Relax en 3D de verdad (motor en tres.js). Objetos con peso, luz de estudio y un final que se hace esperar */
'use strict';

/* texturas de los bloques: la misma máquina corta arena, nieve o tiza, cada una con su material, sus colores y sus grabaciones */
const TEXTURA = { arena: ['', {}], nieve: ['N', { mat: 'nieve', r: .82, rel: .30 }], tiza: ['T', { mat: 'tiza', r: .95, rel: .26 }] };
class Calma extends Scene {
  /* se llama al empezar init(): fija la textura sin gastar el azar de la escena, para no cambiar el resto */
  textura(f = 'arena arena arena nieve nieve tiza') { const R = new RNG(this.R.a ^ this.R.c ^ 0x5eda), q = R.pick(f.split(' ')), m = this.O.tx, t = TEXTURA[m] ? m : q; this.mt = t; this.sx = TEXTURA[t][0]; this.Rt = R; }
  /* material del bloque: k son los datos pensados para arena */
  mate(k) { return this.mt === 'arena' ? k : { ...k, ...TEXTURA[this.mt][1] }; }
  /* colores del bloque, con al menos n capas */
  tinta(n = 0) { return this.R.pick((this.sx === 'N' ? NIEVES : this.sx === 'T' ? TIZAS : ARENAS).filter(a => a.length > n)).map(hex); }
  /* fondo del color del bloque; la nieve y la tiza son claras y piden uno más oscuro */
  fondoDe(C, k = .5) { const { R } = this, c = R.pick(C); if (!this.sx) { const b = mixL(c, [1, 1, 1], k); return this.fondo({ a: b, b: mixL(b, [1, 1, 1], .4) }); } const b = hex(this.Rt.pick(this.sx === 'N' ? FRIOS : PIZARRAS)); return this.fondo({ a: b, b: mixL(b, [1, 1, 1], .30), cielo: mixL(b, [1, 1, 1], .76), tierra: mixL(mixL(b, [1, 1, 1], .22), [.50, .56, .66], .55) }); }
  /* ruido del material: cada textura tiene sus propias tomas */
  so(n, v, p, r, d, en, su) { if (n === 'arena' && this.sx === 'N') v *= 1.28; this.S.fx(this.S.asmr && this.sx && CON.has(n) ? n + this.sx : n, v, p, r, d, en, su); }
  /* contacto que se sabe de antemano (instante c): lo que falta para él, una sola vez, con L segundos de margen para que la toma entre suave */
  avisa(k, c, L = .15) { const A = this._av || (this._av = new Set()); if (this.t < c - L || A.has(k)) return 0; A.add(k); return Math.max(1e-4, c - this.t); }
  /* con «sonidos de rebote» suena el ruido de lo que pasa (corte, agua, clic); con piano, la siguiente nota de la pieza */
  suena(fx, v = .6, pan = 0, r = 1, en = 0) { if (fx && this.S.asmr) this.so(fx, v, pan, r, 0, en); else this.S.next(v, pan); }
  /* instante que se está dibujando, entre dos pasos */
  td(g) { return this.t - DT * (1 - g.a); }
  /* sonido continuo: se pide en cada paso con el volumen de ese instante, y para en cuanto se deja de pedir */
  cama(fx, v, cada, pan = 0, r = 1) { this.S.cama(this.sx && CON.has(fx) ? fx + this.sx : fx, v, cada, pan, r); }
  /* la receta de «Lluvia de cubos» para todo lo que cae. Un reguero que sube y baja con lo que llega al montón (k: cuánto cuenta cada golpe) y,
     encima, sólo los cubos que de verdad se distinguen: lo que rueda o resbala sin caer ya está en el reguero y no da golpes sueltos.
     Cubos pequeños, sonido más fino y más flojo; y si no para de caer, más separados */
  llueve(M, k, r = 1, pan = 0) {
    const t = this.t, R = this.R, g = M.golpes, m = this.gm || 0, q = clamp((.5 - (M.n ? M.r[M.n - 1] * 2 : .2)) / .31); this.gm = m + (g - m) * .03; const e = this.en, a = this.ea = (this.ea || 0) + (e - (this.ea || 0)) * .014; if (e > .02) this.cama('reguero', .8 * Math.tanh(e * k * Math.pow(clamp(e / (a + .02), .3, 1.5), 1.5) / .8), 2, pan, r);
    if (g > 1.2 && g > m * 1.3 && t > (this.ug || 0) + .07 + .07 * (this.fz || 0) + .34 * clamp((m - 1.5) / 2.5)) { this.ug = t; this.fz = R.n(); this.suena('pof', clamp(g / 8, .16, .85) * (1.05 - .6 * q), clamp(M.gx / 2, -.5, .5), .82 + .30 * q + R.r(.18)); }
  }
  /* algo se vuelca de golpe (una pala que llega al borde, una trampilla): lo oye el reguero, que sube y se apaga solo */
  vuelco(e) { this.en = Math.min(1.4, (this.en || 0) + e); }
  /* lo mismo cuando lo que cae es un manto y no cubos sueltos: el vuelco se va apagando */
  escurre(dt) { this.en = (this.en || 0) * Math.exp(-dt * 2.6); if (this.en > .03) this.cama('reguero', .8 * Math.tanh(this.en), 2, 0, 1); }
  acaba(d = 2.2, v = .8) { if (this.fin) return; this.fin = this.t; this.S.suave = true; this.S.finale(v); this.finish(d); }
  /* decorado: el fondo del estudio manda también en el fundido final */
  fondo(f) { const L = this.L; L.bg0 = f.a; L.bg1 = f.b; L.bloom = f.bloom || 0; L.dark = !!f.osc; L.light = !f.osc; L.mid = false; return this.F0 = { bg0: f.a, bg1: f.b, cielo: f.cielo || mixL(f.b, [1, 1, 1], .25), tierra: f.tierra || mul(f.b, .55), kc: f.kc || [2.1, 2.02, 1.9] }; }
  /* el contador, siempre por debajo de la frase de arriba */
  letrero(g, s, y, z = 120, a = 1) { if (g.tc) y = Math.max(y, (g.tc.bajo - 960 + 22 + z * .42 * g.s - g.oy) / g.s); g.txt(s, 0, y, z, [1, 1, 1], a); }
}
const CON = new Set(['arena', 'roce', 'rebana', 'pof', 'reguero', 'derrumbe', 'cruje']);      // sonidos que tienen toma de nieve y de tiza
const FRIOS = ['#4f7fb5', '#5a6fb0', '#3f8fa8', '#7a6bb0', '#c77a96', '#3d5f8f', '#5fa39c'], PIZARRAS = ['#3f5a50', '#48566a', '#5f5470', '#6e5049', '#2f4a5c', '#7d8a6a'];
const NIEVES = [['#ffffff', '#e2f0ff', '#b9dcfb', '#86bff0', '#5b9fe0'], ['#ffffff', '#ffdbe7', '#ffa6c4', '#ff769f', '#ffdbe7'], ['#ff8c9c', '#ffc382', '#fff0a2', '#a4e6b6', '#96d0fb', '#c9adf8'], ['#f3fdff', '#b2ebf0', '#6dd2df', '#3fadca', '#b2ebf0'], ['#ffffff', '#f4606e', '#ffffff', '#4f92e0', '#ffffff'], ['#ffffff', '#f7f2ff', '#d8c8fa', '#ad93ee', '#8469d8'], ['#fbfdff'], ['#e9f6ff']];
const TIZAS = [['#e8708c', '#f0b840', '#79c074', '#559fdc', '#9b72d2', '#f1ede6'], ['#f1ede6', '#e8776c', '#f1ede6', '#5f9fd0', '#f1ede6'], ['#6fb7b0', '#f3e3a5', '#ee9d7c', '#d96f7e', '#8f6aa8'], ['#ec8fa8', '#a78ade', '#74b0e8', '#7fcfae', '#f0d670'], ['#f1ede6', '#cfe0ea', '#9fbfd6', '#6d98bd', '#476f9c'], ['#f6d9b0', '#eeb07f', '#d9805c', '#b0584a', '#f1ede6'], ['#f1ede6'], ['#ef8f8a']];
const FONDOS = [['#aab4c8', '#c9d0de'], ['#b9b2d2', '#d8d3e6'], ['#d9c9b6', '#eee3d6'], ['#a9bfae', '#d3dfd3'], ['#e2b9b4', '#f2dbd6'], ['#8fb4c4', '#c4dbe3'], ['#c9c7c4', '#e6e5e3'], ['#e6c37e', '#f5e2ba'], ['#7f8fa6', '#b3bfd0']].map(([a, b]) => ({ a: hex(a), b: hex(b) }));
const METAL = { oro: [hex('#f3b545'), .16], cromo: [hex('#dfe3e8'), .08] };


/* montón: cubitos que caen, ruedan y se quedan quietos apoyados en una cara. Por dentro son esferas. Los que ya descansan se duermen
   y no cuestan nada, y cada tamaño tiene su propia rejilla de vecinos: así caben mil sin un solo tirón */
class Monton {
  constructor(n) { this.M = n; this.n = 0; for (const k of ['x', 'y', 'z', 'ox', 'oy', 'oz', 'r', 'wx', 'wy', 'wz', 'qu', 'so', 'im']) this[k] = new Float32Array(n); this.Q = new Float32Array(n * 4); this.s = new Float32Array(n * 3); this.o = new Float32Array(n * 3); this.c = new Float32Array(n * 3).fill(1); this.du = new Uint8Array(n); this.nv = new Uint8Array(n); this.R = []; this.g = 9.5; this.muro = null; this.toc = null; this.golpes = 0; this.gx = 0; this.H = new Int32Array(16384); this.S = new Int32Array(n); this.pa = new Int32Array(60000); this.bote = .06; this.roz = .09; }
  /* s: medios lados, o: de qué parte del bloque viene (para el dibujo de dentro), c: color */
  mete(x, y, z, r, vx, vy, vz, s, o, c) { if (this.n >= this.M) return -1; const i = this.n++; this.x[i] = x; this.y[i] = y; this.z[i] = z; this.ox[i] = x - vx * DT; this.oy[i] = y - vy * DT; this.oz[i] = z - vz * DT; this.r[i] = r; this.Q[i * 4 + 3] = 1; for (let k = 0; k < 3; k++) { this.s[i * 3 + k] = s[k]; this.o[i * 3 + k] = o[k]; if (c) this.c[i * 3 + k] = c[k]; } this.qu[i] = this.so[i] = this.du[i] = this.im[i] = 0; let l = this.R.findIndex(q => Math.abs(q - r) < r * .04); if (l < 0) l = this.R.push(r) - 1; this.nv[i] = l; return i; }
  despierta() { this.du.fill(0); this.qu.fill(0); this.so.fill(0); }
  paso(dt) {
    const { n, x, y, z, ox, oy, oz, r, wx, wy, wz, H, S, qu, so, du, nv, R, Q, pa, im } = this, g = this.g * dt * dt, dr = Math.exp(-dt * .5), NL = R.length; this.golpes = 0; let viv = 0;
    for (let i = 0; i < n; i++) { if (du[i]) continue; viv++; const a = (x[i] - ox[i]) * dr, b = (y[i] - oy[i]) * dr - g, c = (z[i] - oz[i]) * dr; ox[i] = x[i]; oy[i] = y[i]; oz[i] = z[i]; x[i] += a; y[i] += b; z[i] += c; im[i] = 0; } this.vivos = viv; if (!viv) return;
    H.fill(-1); for (let i = 0; i < n; i++) { const C = R[nv[i]] * 2.1, k = (Math.imul(Math.floor(x[i] / C), 73856093) ^ Math.imul(Math.floor(y[i] / C), 19349663) ^ Math.imul(Math.floor(z[i] / C), 83492791) ^ Math.imul(nv[i], 2654435)) & 16383; S[i] = H[k]; H[k] = i; }
    /* parejas que pueden tocarse en este paso */
    let np = 0; for (let i = 0; i < n; i++) { if (du[i]) continue; const xi = x[i], yi = y[i], zi = z[i], ri = r[i], li = nv[i]; for (let l = 0; l < NL; l++) { if (R[l] < ri * .96) continue; const C = R[l] * 2.1, m = ri + R[l], a0 = Math.floor((xi - m) / C), a1 = Math.floor((xi + m) / C), b0 = Math.floor((yi - m) / C), b1 = Math.floor((yi + m) / C), c0 = Math.floor((zi - m) / C), c1 = Math.floor((zi + m) / C), kl = Math.imul(l, 2654435); for (let a = a0; a <= a1; a++) for (let b = b0; b <= b1; b++) for (let c = c0; c <= c1; c++) for (let j = H[(Math.imul(a, 73856093) ^ Math.imul(b, 19349663) ^ Math.imul(c, 83492791) ^ kl) & 16383]; j >= 0; j = S[j]) { if (j === i || nv[j] !== l || (l === li && !du[j] && j < i)) continue; const X = x[j] - xi, Y = y[j] - yi, Z = z[j] - zi, D = (ri + r[j]) * 1.08; if (X * X + Y * Y + Z * Z < D * D && np < 59998) { pa[np++] = i; pa[np++] = j; } } } }
    for (let it = 0; it < 3; it++) {
      for (let k = 0; k < np; k += 2) { const i = pa[k], j = pa[k + 1], X = x[j] - x[i], Y = y[j] - y[i], Z = z[j] - z[i], D = r[i] + r[j], q = X * X + Y * Y + Z * Z; if (q >= D * D || q < 1e-9) continue; const l = Math.sqrt(q), e = (D - l) / l * .9;
        const vx = (x[j] - ox[j]) - (x[i] - ox[i]), vy = (y[j] - oy[j]) - (y[i] - oy[i]), vz = (z[j] - oz[j]) - (z[i] - oz[i]);
        if (!it) { const vn = -(vx * X + vy * Y + vz * Z) / l / dt; if (vn > im[i]) im[i] = vn; if (vn > im[j]) im[j] = vn; if (du[j] && vn > 1.1) { du[j] = 0; qu[j] = .1; so[j] = 0; ox[j] = x[j]; oy[j] = y[j]; oz[j] = z[j]; } }
        if (du[j]) { x[i] -= X * e; y[i] -= Y * e; z[i] -= Z * e; if (!it) { ox[i] += (x[i] - ox[i]) * this.roz; oz[i] += (z[i] - oz[i]) * this.roz; } continue; }
        const mi = r[i] * r[i] * r[i], mj = r[j] * r[j] * r[j], p = e * mj / (mi + mj), s = e * mi / (mi + mj); x[i] -= X * p; y[i] -= Y * p; z[i] -= Z * p; x[j] += X * s; y[j] += Y * s; z[j] += Z * s; if (!it) { const f = this.roz * .5; ox[i] -= vx * f; ox[j] += vx * f; oy[i] -= vy * f; oy[j] += vy * f; oz[i] -= vz * f; oz[j] += vz * f; } }
      for (let i = 0; i < n; i++) if (!du[i]) this.muro(i, it, this);
    }
    for (let i = 0; i < n; i++) {
      if (du[i]) continue; const a = (x[i] - ox[i]) / dt, b = (y[i] - oy[i]) / dt, c = (z[i] - oz[i]) / dt, v = Math.sqrt(a * a + b * b + c * c), m = 1 - Math.exp(-dt * 6), o = i * 4; if (im[i] > .8) { if (im[i] > this.golpes) { this.golpes = im[i]; this.gx = x[i]; } if (this.toc) this.toc(i, im[i]); }
      if (v > 9) { const k = dt * 9 / v; ox[i] = x[i] - a * k; oy[i] = y[i] - b * k; oz[i] = z[i] - c * k; } if (v < .12) { ox[i] += (x[i] - ox[i]) * .2; oz[i] += (z[i] - oz[i]) * .2; }
      wx[i] += (c / r[i] * .75 - wx[i]) * m; wz[i] += (-a / r[i] * .75 - wz[i]) * m; wy[i] *= 1 - m * .4; const w = Math.sqrt(wx[i] * wx[i] + wy[i] * wy[i] + wz[i] * wz[i]); let q0 = Q[o], q1 = Q[o + 1], q2 = Q[o + 2], q3 = Q[o + 3];
      if (w > .05) { const h = w * dt / 2, sn = Math.sin(h) / w, X = wx[i] * sn, Y = wy[i] * sn, Z = wz[i] * sn, W0 = Math.cos(h), a0 = W0 * q0 + X * q3 + Y * q2 - Z * q1, a1 = W0 * q1 - X * q2 + Y * q3 + Z * q0, a2 = W0 * q2 + X * q1 - Y * q0 + Z * q3, a3 = W0 * q3 - X * q0 - Y * q1 - Z * q2; q0 = a0; q1 = a1; q2 = a2; q3 = a3; }
      qu[i] = v < .8 ? qu[i] + dt : 0; so[i] = v < .16 ? so[i] + dt : 0; let me = 1;
      if (qu[i] > .03) { /* la cara que ya mira más hacia arriba acaba de asentarse: el eje vertical de cada cara es la fila «y» del giro */
        const yx = 2 * (q0 * q1 + q3 * q2), yy = 1 - 2 * (q0 * q0 + q2 * q2), yz = 2 * (q1 * q2 - q3 * q0), ax = Math.abs(yx), ay = Math.abs(yy), az = Math.abs(yz); let e = ay >= ax && ay >= az ? 1 : ax >= az ? 0 : 2, sg; me = e === 1 ? ay : e === 0 ? ax : az; sg = (e === 1 ? yy : e === 0 ? yx : yz) < 0 ? -1 : 1;
        if (me < .99995) { let mx, mz; if (e === 0) { mx = 1 - 2 * (q1 * q1 + q2 * q2); mz = 2 * (q0 * q2 - q3 * q1); } else if (e === 1) { mx = 2 * (q0 * q1 - q3 * q2); mz = 2 * (q1 * q2 + q3 * q0); } else { mx = 2 * (q0 * q2 + q3 * q1); mz = 1 - 2 * (q0 * q0 + q1 * q1); } mx *= sg; mz *= sg; const L = Math.sqrt(mx * mx + mz * mz) || 1, A = Math.acos(Math.min(1, me)) * (1 - Math.exp(-dt * 13)) / 2, sn = Math.sin(A) / L, X = -mz * sn, Z = mx * sn, W0 = Math.cos(A), a0 = W0 * q0 + X * q3 - Z * q1, a1 = W0 * q1 - X * q2 + Z * q0, a2 = W0 * q2 + X * q1 + Z * q3, a3 = W0 * q3 - X * q0 - Z * q2; q0 = a0; q1 = a1; q2 = a2; q3 = a3; } }
      const l = 1 / Math.sqrt(q0 * q0 + q1 * q1 + q2 * q2 + q3 * q3); Q[o] = q0 * l; Q[o + 1] = q1 * l; Q[o + 2] = q2 * l; Q[o + 3] = q3 * l; if (so[i] > .4 && me > .9995) { du[i] = 1; ox[i] = x[i]; oy[i] = y[i]; oz[i] = z[i]; wx[i] = wy[i] = wz[i] = 0; }
    }
  }
  vuelca(a, k, i0, n, al) { const { x, y, z, ox, oy, oz, Q, s, o, c } = this; for (let i = i0; i < i0 + n; i++, k += 20) { const t = i * 3, q = i * 4; a[k] = ox[i] + (x[i] - ox[i]) * al; a[k + 1] = oy[i] + (y[i] - oy[i]) * al; a[k + 2] = oz[i] + (z[i] - oz[i]) * al; a[k + 3] = 0; a[k + 4] = Q[q]; a[k + 5] = Q[q + 1]; a[k + 6] = Q[q + 2]; a[k + 7] = Q[q + 3]; a[k + 8] = s[t]; a[k + 9] = s[t + 1]; a[k + 10] = s[t + 2]; a[k + 11] = 0; a[k + 12] = c[t]; a[k + 13] = c[t + 1]; a[k + 14] = c[t + 2]; a[k + 15] = 1; a[k + 16] = o[t]; a[k + 17] = o[t + 1]; a[k + 18] = o[t + 2]; a[k + 19] = 0; } }
}
const suelo0 = (M, i, y, f = .3) => { const d = y + M.r[i] - M.y[i]; if (d > 0) { const v = M.y[i] - M.oy[i]; M.y[i] += d; if (v < -.006) { const k = -v / DT; if (k > M.im[i]) M.im[i] = k; M.oy[i] = M.y[i] + v * M.bote; } else M.oy[i] = M.y[i] - Math.max(0, v) * .2; M.ox[i] += (M.x[i] - M.ox[i]) * f * .4; M.oz[i] += (M.z[i] - M.oz[i]) * f * .4; } };
/* migas: granitos de arena que se desprenden, caen y se quedan donde caen. suelo(x, z) dice a qué altura */
class Migas {
  constructor(n, R, suelo) { this.M = n; this.R = R; this.suelo = suelo; this.n = 0; this.k = 0; for (const k of ['x', 'y', 'z', 'vx', 'vy', 'vz', 'r', 'g']) this[k] = new Float32Array(n); this.c = new Float32Array(n * 3); this.q = new Uint8Array(n); }
  echa(x, y, z, vx, vy, vz, r, c) { const i = this.k; this.k = (i + 1) % this.M; this.n = Math.max(this.n, i + 1); this.x[i] = x; this.y[i] = y; this.z[i] = z; this.vx[i] = vx; this.vy[i] = vy; this.vz[i] = vz; this.r[i] = r; this.g[i] = this.R.r(6.28); this.q[i] = 0; const t = this.R.r(.82, 1.12); for (let k = 0; k < 3; k++) this.c[i * 3 + k] = Math.min(1, c[k] * t); }
  paso(dt) { const { n, x, y, z, vx, vy, vz, r, q } = this, dr = Math.exp(-dt * 1.2); for (let i = 0; i < n; i++) { if (q[i]) continue; vy[i] = (vy[i] - 9.5 * dt) * dr; vx[i] *= dr; vz[i] *= dr; x[i] += vx[i] * dt; y[i] += vy[i] * dt; z[i] += vz[i] * dt; const s = this.suelo(x[i], z[i], y[i]) + r[i] * .5; if (y[i] < s) { y[i] = s; if (vy[i] < -1.2) { vy[i] *= -.12; vx[i] *= .5; vz[i] *= .5; } else q[i] = 1; } } }
  vuelca(a, k, i0, n) { const { x, y, z, r, c, g } = this; for (let i = i0; i < i0 + n; i++, k += 20) { const t = i * 3, s = r[i], h = g[i] * .5; a[k] = x[i]; a[k + 1] = y[i]; a[k + 2] = z[i]; a[k + 3] = 0; a[k + 4] = Math.sin(h) * .6; a[k + 5] = Math.sin(h) * .8; a[k + 6] = 0; a[k + 7] = Math.cos(h); a[k + 8] = s; a[k + 9] = s * .75; a[k + 10] = s; a[k + 11] = 0; a[k + 12] = c[t]; a[k + 13] = c[t + 1]; a[k + 14] = c[t + 2]; a[k + 15] = 1; a[k + 16] = a[k + 17] = a[k + 18] = a[k + 19] = 0; } }
  pinta(t3) { t3.lote(t3.malla('miga', () => Malla.esfera(6, 4)), this, 0, this.n, 1, { r: .95 }); }
}
/* cuchillo de cocina: el filo mira hacia abajo y la punta hacia +x */
const cuchillo = (L = 3.6, h = .62) => { const v = [], x = [], N = 40; for (const s of [1, -1]) { const o = v.length / 10; for (let i = 0; i <= N; i++) { const u = i / N, X = u * L, b = h * .92 * Math.pow(Math.max(0, (u - .45) / .55), 2.6), t = h - .05 * h * u - h * .02 * u * u; for (let j = 0; j <= 4; j++) { const w = j / 4, y = lerp(b, Math.max(b + .001, t), w), z = s * .030 * Math.min(1, w * 1.7) * (1 - u * .4), n = V3.n([.02, w < .55 ? -.09 : .012, s]); v.push(X, y, z, ...n, u, w, 0, 0); } } for (let i = 0; i < N; i++) for (let j = 0; j < 4; j++) { const p = o + i * 5 + j; x.push(p, p + 5, p + 1, p + 1, p + 5, p + 6); } } { const o = v.length / 10; for (let i = 0; i <= N; i++) { const u = i / N, X = u * L, t = h - .05 * h * u - h * .02 * u * u; for (const s of [1, -1]) v.push(X, t, s * .030 * (1 - u * .4), 0, 1, 0, u, 1, 0, 0); } for (let i = 0; i < N; i++) { const p = o + i * 2; x.push(p, p + 1, p + 2, p + 1, p + 3, p + 2); } } return { v, x }; };
const capasTex = (t3, k, C) => { const d = new Uint8Array(C.length * 4); C.forEach((c, i) => { for (let j = 0; j < 3; j++) d[i * 4 + j] = Math.round(Math.sqrt(clamp(c[j])) * 255); d[i * 4 + 3] = 255; }); return t3.datos(k, C.length, 1, d); };
const ARENAS = [['#f0424a', '#f98b2c', '#ffd43a', '#3fb257', '#2c86d1', '#7c3fa0'], ['#ff2f92', '#ff6fb3', '#ffa9d2', '#ffd9ea', '#ffffff'], ['#0b4f8a', '#1583c4', '#34b6df', '#8fe0e6', '#f2f6dc'], ['#5a2ea6', '#9a3fc4', '#e24fb6', '#ff7d8a', '#ffc070'], ['#0f7a5a', '#2fb07a', '#9fdc7c', '#f4ef9a', '#ffb45c'], ['#ff5a36', '#fff1de', '#ff5a36', '#fff1de', '#ff5a36'], ['#16c5bd', '#ff5b7f', '#ffe066', '#16c5bd', '#ff5b7f', '#ffe066'], ['#f7e9d0', '#e8b98a', '#c9785a', '#8a4338', '#4a2530'], ['#e8186d'], ['#7a2be0'], ['#12b0c9']];

/* ===== Arena cinética: un cubo de capas, un cuchillo de verdad y cada vez más cortes ===== */
SCENES.corte = class extends Calma {
  init() {
    this.textura(); const { R } = this, f0 = R.pick(FONDOS); this.sx ? 0 : this.fondo(f0); const v = this.v = this.o('v', () => 1); this.n = this.o('n', () => R.i(6, 9)); this.C = this.tinta(); if (this.sx) this.fondoDe(this.C); if (R.chance(.4)) this.C.reverse(); this.ny = this.C.length > 1 ? this.C.length : 5; this.A = 2; this.Hh = R.pick([1.7, 2, 2]); this.ti = R.chance(.4); this.rx = R.r(50); this.gx = []; this.gz = []; this.gy = []; this.cx = this.cz = this.cy = 0; this.M = null; this.E = []; let t = .7; const n = this.n, add = (e, d) => { d /= v; this.E.push({ e, t, d }); t += d; };
    for (let i = 1; i < n; i++) add('x', i === 1 ? 1.7 : lerp(1.35, .85, i / n)); t += .5; for (let i = 1; i < n; i++) add('z', lerp(1.0, .62, i / n)); t += .45; for (let i = 1; i < this.ny; i++) add('y', .75); this.tf = t + 1.0; this.nc = 0; this.i = 0;
  }
  update(dt) {
    const t = this.t; this.heat = Math.min(1, t / this.tf) * .6; const e = this.E[this.i]; if (e && t > e.t + e.d * .5) { const g = this['g' + e.e]; g.push(t); this['c' + e.e]++; this.nc++; this.i++; } if (e) { const y = e.e === 'y', l = e.d * (y ? .19 : .266), h = this.avisa(e, e.t + e.d * (y ? .25 : .234) + l * .3); /* del roce con la cara de arriba a la tabla */ if (h) { const a = !this.sx; this.so('rebana', a ? .86 : .95, (this.i % 2 ? .3 : -.3), .88 + .10 * this.i / this.E.length + .06 * this.R.n(), 0, h, this.sx ? 0 : 3); } }
    /* la hoja roza mientras atraviesa el bloque, y menos al salir por donde ha entrado */
    for (const q of [e, this.E[this.i - 1]]) if (q) { const u = (t - q.t) / q.d, y = q.e === 'y' ? .20 : .22, b = Math.sin(PI * clamp((u - y) / .30)), s = Math.sin(PI * clamp((u - .54) / .26)); if (b > .02 || s > .02) { this.cama('roce', Math.max(.70 * b, .20 * s), 2, this.i % 2 ? .2 : -.2, .96); break; } }
    if (t > this.tf && !this.M) { const P = this.piezas(t), M = this.M = new Monton(P.length); this.pz = P; const b = this.Hh / this.ny, a = this.A / this.n, r = Math.min(a, b) * .5 * .98; for (const p of P) { const l = Math.hypot(p.x, p.z) || 1, k = .35 + 1.15 * (p.y / this.Hh); M.mete(p.x * 1.04, p.y, p.z * 1.04, r, p.x / l * k + this.R.r(-.2, .2), this.R.r(0, .5), p.z / l * k + this.R.r(-.2, .2), p.s, p.o, this.C[0]); } const LX = 2.55, LZ = 2.05; M.muro = (i, it) => { const x = M.x[i], z = M.z[i]; if (Math.abs(x) < LX && Math.abs(z) < LZ && M.y[i] > -.1) suelo0(M, i, 0); else suelo0(M, i, -.26); }; M.toc = (i, v) => { this.en += M.r[i] * Math.min(v, 6) * .03; }; this.en = .3; if (!this.S.asmr) this.suena(0, .95); }
    if (this.M) { this.en *= Math.exp(-dt * 7); this.M.paso(dt); this.llueve(this.M, .8); if (t > this.tf + 2.0) this.acaba(2.6); }
  }
  /* trozos en el instante t: los cortes ya dados se abren un poco */
  piezas(t) { const n = this.n, a = this.A / n, ny = this.ny, b = this.Hh / ny, o = [], ab = (g, k) => g.slice(0, k).reduce((s, q) => s + .055 * easeOut((t - q) / .4), 0), eje = (c, g, m, w) => { const l = []; for (let i = 0; i <= c; i++) { const p = i, q = i < c ? i + 1 : m; l.push([(p + q) / 2 * w, (q - p) * w, ab(g, i) - ab(g, g.length) / 2]); } return l; };
    const X = eje(this.cx, this.gx, n, a), Z = eje(this.cz, this.gz, n, a), Y = []; for (let i = 0; i <= this.cy; i++) { const q = ny - i, p = i < this.cy ? q - 1 : 0; Y.push([(p + q) / 2 * b, (q - p) * b, this.gy.slice(i).reduce((s, g) => s + .03 * easeOut((t - g) / .4), 0)]); }
    for (const x of X) for (const z of Z) for (const y of Y) o.push({ x: x[0] - this.A / 2 + x[2], y: y[0] + y[2], z: z[0] - this.A / 2 + z[2], s: [x[1] / 2, y[1] / 2, z[1] / 2], o: [x[0] + this.rx, y[0], z[0]] }); return o; }
  render(g) {
    const t3 = Tres.de(g), t = this.td(g), n = this.n, a = this.A / n, f = this.M ? smooth(0, 1.6, t - this.tf) : 0, an = -.62 + .16 * Math.sin(t * .11) + t * .006, D = 13.0 + f * 1.4; this.cam(g);
    t3.empieza({ ...this.F0, ojo: [Math.sin(an) * D * .86, 5.6 + f * .8, Math.cos(an) * D * .86], centro: [0, 1.32 - f * .3, 0], campo: 29, R: 4.6, C: [0, .8, 0], luz: [.55, .78, .32], ao: 1.0, blando: 1.2 });
    const pl = t3.malla('suelo', () => Malla.plano()), cj = t3.malla('caja', () => Malla.caja()); t3.pon(pl, [{ y: -.26, s: [40, 1, 40] }], { mat: 'fondo', A: [2, .75, .8], C2: mul(this.F0.bg0, .5), sin: 1 }); t3.pon(cj, [{ y: -.13, s: [2.6, .13, 2.1], c: hex('#d9ad78'), o: [this.rx, 0, 0] }], { B: .07, mat: 'madera', r: .5, rel: .5 });
    const una = this.C.length === 1, tm = capasTex(t3, 'arena', this.C.slice().reverse()), k = this.mate({ B: Math.min(.03, a * .16), mat: 'arena', r: .85, rel: .42, A: una ? [0, 0, 0, 30] : [this.C.length, 1 / this.Hh, 0, 30], tm }), c = this.C[0];
    if (this.M) t3.lote(t3.malla('caja1', () => Malla.caja(1)), this.M, 0, this.M.n, g.a, k); else { const I = this.piezas(t); for (const p of I) p.c = c; t3.pon(cj, I, k); }
    /* el cuchillo */
    const e = this.E[Math.min(this.i, this.E.length - 1)], pr = this.E[this.i - 1], q = pr && t < pr.t + pr.d ? pr : e; if (t < this.tf + .3) {
      const u = clamp((t - q.t) / q.d), ix = this.E.filter(p => p.e === q.e).indexOf(q) + 1, ba = u < .5 ? 1 - easeIn(clamp((u - .12) / .38)) * 0 - smooth(.12, .5, u) : smooth(.52, .95, u), no = this.E[this.i], fu = !no || t < .7 ? (t < .7 ? 1 - easeOut(t / .7) : easeIn((t - q.t - q.d * .6) / .5)) : 0, st = t3.malla('cuch', () => cuchillo()), S = ix; let Q, p; const L = this.Hh, ade = lerp(.55, -.35, smooth(.1, .5, u));
      if (q.e === 'x') { p = [ix * a - 1, lerp(.0, L + .55, ba) + fu * 4, 2.35 - ade * .6]; Q = qEje(0, 1, 0, PI / 2); } else if (q.e === 'z') { p = [-2.3 + ade * .6, lerp(0, L + .55, ba) + fu * 4, ix * a - 1]; Q = Q0; } else { const y = this.Hh - ix * this.Hh / this.ny, w = u < .5 ? smooth(.05, .5, u) : 1 - smooth(.55, 1, u); p = [-2.6 - fu * 3, y + .01, lerp(2.9, -1.2, w)]; Q = qEje(1, 0, 0, -PI / 2); }
      const ti = this.ti ? { mat: 'acero', A: [2, 190, 1, 1], r: .16, me: 1 } : { mat: 'acero', A: [2, 190, 1], r: .2, me: 1 }, cc = this.ti ? hex('#8f7dff') : hex('#d3d7dc'); t3.pon(st, [{ x: p[0], y: p[1], z: p[2], q: Q, c: cc, a: this.ti ? .5 : 1 }], ti); const h = qRot(Q, [-.62, .40, 0]); t3.pon(cj, [{ x: p[0] + h[0], y: p[1] + h[1], z: p[2] + h[2], q: Q, s: [.68, .16, .085], c: hex('#1d1c20') }], { B: .07, r: .35 });
    }
    t3.acaba(); const nP = (this.cx + 1) * (this.cz + 1) * (this.cy + 1), tt = this.M ? nP + ' CUBES' : this.nc + (this.nc === 1 ? ' CUT' : ' CUTS'), l = (this.nc ? t - Math.max(...this.gx, ...this.gz, ...this.gy, 0) : 9); this.letrero(g, tt, -462, 104 * (1 + .14 * (1 - easeOut(l / .3))));
  }
};

/* ===== Bloque de arena que atraviesa rejas cada vez más finas; una guillotina va cortando y todo cae hecho cubitos ===== */
/* hoja de guillotina: plancha con el filo abajo, en y = 0 */
const guillotina = () => Malla.prisma([[-1, 1], [-1, .16], [.1, 0], [1, .16], [1, 1]]);
/* arena para t3.pon: C capas de abajo arriba en un alto h */
const arenaK = (t3, k, C, h, B, e = 30) => ({ B, mat: 'arena', r: .88, rel: .42, A: C.length > 1 ? [C.length, 1 / h, 0, e] : [0, 0, 0, e], tm: capasTex(t3, k, C) });
SCENES.rejilla = class extends Calma {
  init() {
    this.textura(); const { R } = this; this.C = this.tinta(3); if (R.chance(.5)) this.C.reverse(); this.fondoDe(this.C, .42); this.ns = R.pick([[2, 3, 5, 8], [2, 4, 6, 8], [3, 4, 6, 8]]); this.v = this.o('v', () => 1); this.A = 1.56; this.rx = R.r(60); this.ac = R.pick(this.C);
    const M = this.M = new Monton(1100), X0 = this.X0 = .56, X1 = this.X1 = 4.5, Z = this.Zm = 1.62, Y = this.Yb = -2.1; const m = (P, O, i, v, s) => { const d = (v - s * M.r[i] - P[i]) * s; if (d < 0) { const o = P[i] - O[i]; P[i] += d * s; O[i] = P[i] + o * .1; } }; M.muro = i => { if (M.y[i] < .9) { m(M.x, M.ox, i, X1, 1); m(M.z, M.oz, i, Z, 1); m(M.z, M.oz, i, -Z, -1); } const r = M.r[i]; if (M.y[i] > -r * .4) { const at = this.at + r; if (M.x[i] < at) { const d = Math.min(.05, at - M.x[i]); M.x[i] += d; M.ox[i] = M.x[i] - Math.min(d, .012); } if (M.x[i] < X0) return suelo0(M, i, 0, .04); } else { const d = X0 + r - M.x[i]; if (d > 0) M.x[i] += Math.min(d, .022); } suelo0(M, i, Y, 1); };
    const G = this.G = new Migas(900, R, (x, z) => x < X0 && Math.abs(z) < 1.25 ? 0 : x < X1 && Math.abs(z) < Z ? Y : Y - .2); this.en = 0; M.toc = (i, v) => { this.en += M.r[i] * Math.min(v, 6) * .045; if (v < 2.2) return; const c = this.color(M.o[i * 3 + 1]), r = M.r[i]; for (let k = Math.min(5, 1 + r * v * 2.2) | 0; k > 0; k--) { const a = R.r(TAU); G.echa(M.x[i] + Math.cos(a) * r, M.y[i] - r * .7, M.z[i] + Math.sin(a) * r, Math.cos(a) * R.r(.2, .9), R.r(.2, 1), Math.sin(a) * R.r(.2, .9), R.r(.010, .024), c); } };
    /* guion: por cada reja, el bloque avanza una rebanada, para, y baja la hoja */
    this.at = -9; this.k = -1; this.lv = []; let t = .35; const A = this.A, v = this.v; this.ns.forEach((n, k) => { const s = A / n, L = { n, s, t0: t, S: [], c: [], i0: 0 }; let x = -3.7; const va = (d, q) => { L.S.push([t, t + q / v, x, x + d]); t += q / v; x += d; }; va(3.7, k ? .86 : .9); for (let j = 0; j < n - 1; j++) { const d = j ? s : X0 + s; va(d, .17 + d * (j ? .70 : .74)); L.c.push(t); t += .34 / v; } L.u = t; va(s * 1.08, .26 + s * .62); L.fin = t; t += .50 / v; this.lv.push(L); }); this.nu = 0; this.ug = 0; this.fz = 0; this.sig();
  }
  color(y) { const C = this.C; return C[clamp(Math.floor(y / this.A * C.length), 0, C.length - 1)]; }
  sig() { this.k++; const L = this.q = this.lv[this.k]; this.co = new Int8Array(L.n); this.j = 0; this.ul = 0; L.i0 = this.M.n; }
  pos(t) { const S = this.q.S; for (const [a, b, x, y] of S) if (t < b) return t <= a ? x : x + (y - x) * ((u, m) => u < m ? u * u / (2 * m) / (1 - m) : u > 1 - m ? 1 - (1 - u) * (1 - u) / (2 * m) / (1 - m) : (u - m / 2) / (1 - m))((t - a) / (b - a), .32); return S[S.length - 1][3]; }
  /* filo de la guillotina: descansa bien por encima del bloque, cae acelerando y sube sin prisa */
  filo(t) { const H = this.A + .72; let h = 1; for (const L of this.lv) for (const c of L.c) { const u = (t - c) * this.v; if (u > 0 && u < .60) h = Math.min(h, u < .15 ? 1 - Math.pow(u / .15, 1.7) : u < .20 ? 0 : easeIO((u - .20) / .40)); } return h * H - .05; }
  update(dt) {
    const { M, G, A, R, X0 } = this, t = this.t, L = this.q, { n, s } = L; this.heat = this.k / 4; const x = this.x = this.pos(t), v = (x - this.pos(t - dt)) / dt, y = this.filo(t), rz = A / 2;
    if (v > .02 && x > .01) { this.cama('roce', .22 + .46 * Math.min(1, v / 1.1), 2, -.1, .97 + .02 * this.k); this.mg = (this.mg || 0) + dt * v * (16 + 9 * n); while (this.mg > 1) { this.mg--; const h = R.r(0, A); G.echa(R.r(.05, .16), h, R.r(-rz, rz), R.r(0, .35), R.r(-.2, .2), R.r(-.15, .15), R.r(.009, .021), this.color(h)); } }
    /* cada fila se suelta cuando el filo la ha pasado */
    const c = L.c[this.j], en = c == null ? 0 : this.avisa(this.k + '_' + this.j, c + .060 / this.v); if (en) this.suena('rebana', 1, .1, .94 + .12 * R.n(), en); if (c != null && t >= c) {
      for (let b = n - 1; b >= 0; b--) if (this.co[b] === this.j && y < b * s) {
        this.co[b]++; const h = s / 2 * .985, r = s * .5 * .97; for (let a = 0; a < n; a++) { const Y = (b + .5) * s, z = (a + .5) * s - rz; M.mete(X0 + .02 + s / 2, Y, z, r, .34 + .12 * this.k + .40 * Y / A + R.r(-.1, .1), -.5 - .5 * R.n(), z * .22 + R.r(-.08, .08), [h, h, h], [A - (this.j + .5) * s + this.rx, Y, z]); this.nu++; }
        for (let a = 0; a < 5; a++) { const h = b * s + R.r(s); G.echa(X0 + R.r(0, .05), h, R.r(-rz, rz), R.r(.1, .9), R.r(-1.4, 0), R.r(-.3, .3), R.r(.010, .024), this.color(h)); }
      } if (this.co[0] > this.j) { this.j++; this.tc = t; }
    }
    this.at = x - A; if (t >= L.u && !this.ul) { this.ul = 1; this.tc = t + .12; const h = s / 2 * .985, r = s * .5 * .97; for (let b = 0; b < n; b++) for (let a = 0; a < n; a++) { const Y = (b + .5) * s, z = (a + .5) * s - rz; M.mete(x - this.co[b] * s - s / 2, Y, z, r, 0, 0, 0, [h, h, h], [s / 2 + this.rx, Y, z]); this.nu++; } }
    this.en *= Math.exp(-dt * 7); M.paso(dt); G.paso(dt); this.llueve(M, .8, 1 + .05 * this.k, .15);
    if (t > L.fin) { if (this.k < this.lv.length - 1) { if (t > L.fin + .50 / this.v) this.sig(); } else if (t > L.fin + 1.0) this.acaba(2.8); }
  }
  render(g) {
    const t3 = Tres.de(g), t = this.td(g), { A, M, X0, X1 } = this, Z = this.Zm, Y = this.Yb, L = this.q, { n, s } = L, z1 = smooth(0, 2.2, t - this.lv[this.lv.length - 1].fin), an = .66 + .06 * Math.sin(t * .2) - z1 * .12, D = 21.9 - z1 * 3.8; this.cam(g); const cj = t3.malla('caja', () => Malla.caja()), c1 = t3.malla('caja1', () => Malla.caja(1)), bl = hex('#f2efea'), ace = { mat: 'acero', A: [2, 60, 2], r: .24, me: 1 };
    t3.empieza({ ...this.F0, ojo: [1.2 + Math.sin(an) * D * .82, 9.7 - z1 * .6, Math.cos(an) * D * .82], centro: [1.32 + z1 * .8, 1.15 - z1 * 1.6, 0], campo: 26.5, R: 6.2, C: [.7, -.2, 0], luz: [.35, .85, .5], ao: 1.0, blando: 1.1 });
    t3.pon(t3.malla('suelo', () => Malla.plano()), [{ y: Y - .2, s: [40, 1, 40] }], { mat: 'fondo', A: [2.4, .8, .85], C2: mul(this.F0.bg0, .5), sin: 1 });
    /* mesa de madera, bandeja y raíles */
    const w = .1; t3.pon(cj, [{ x: X0 / 2 - 3, y: Y / 2 - .1, s: [3 + X0 / 2 - .03, -Y / 2 + .1, 1.25], c: hex('#d9ad78'), o: [this.rx, 0, 0] }], { B: .07, mat: 'madera', r: .5, rel: .5 }); t3.pon(cj, [[(X0 + X1) / 2, Y - .1, 0, (X1 - X0) / 2 + w, .1, Z + w], [X1 + w, Y + .45, 0, w, .55, Z + w * 2], [(X0 + X1) / 2, Y + .45, -Z - w, (X1 - X0) / 2 + w, .55, w], [(X0 + X1) / 2, Y + .45, Z + w, (X1 - X0) / 2 + w, .55, w]].map(q => ({ x: q[0], y: q[1], z: q[2], s: q.slice(3), c: bl })), { B: .06, r: .3 }); t3.pon(cj, [-1, 1].map(k => ({ x: -3.0, y: .06, z: k * 1.03, s: [2.7, .06, .06], c: METAL.oro[0] })), { B: .05, me: 1, r: .22 });
    /* bloque por detrás de la reja y barras por delante, con las filas que la hoja ya ha soltado más cortas */
    const x = this.pos(t), at = x - A, ofs = X => X - at + this.rx, k = this.mate(arenaK(t3, 'arena', this.C, A, .045)), I = [], J = [], tr = Math.min(0, x); if (at < 0 && tr > at) I.push({ x: (at + tr) / 2, y: A / 2, s: [(tr - at) / 2, A / 2, A / 2], o: [ofs((at + tr) / 2), A / 2, 0] });
    if (x > .001 && !this.ul) { const a = Math.max(0, at); for (let j = 0; j < n; j++) { const b = x - this.co[j] * s; if (b > a + 1e-4) for (let i = 0; i < n; i++) { const y = (j + .5) * s, z = (i + .5) * s - A / 2; J.push({ x: (a + b) / 2, y, z, s: [(b - a) / 2, s / 2 * .972, s / 2 * .972], o: [ofs((a + b) / 2), y, z] }); } } } if (I.length) t3.pon(cj, I, k); if (J.length) t3.pon(c1, J, { ...k, B: Math.min(.022, s * .09) });
    this.lv.forEach((l, i) => { if (i > this.k) return; const f = i < this.k ? this.lv[i + 1].i0 : M.n; t3.lote(i < 2 ? cj : c1, M, l.i0, f - l.i0, g.a, { ...k, B: Math.min(.034, l.s * .10) }); }); this.G.pinta(t3);
    /* empujador con un dedo por hueco de la reja: así sale también la última fila */
    const re = easeIO((t - L.fin) * this.v / .42), em = lerp(at, -6.4, re) - .84, sd = s / 2 * .80; t3.pon(cj, [{ x: em, y: A / 2, s: [.1, A / 2 * .96, A / 2 * .96], c: bl }, { x: em - 2.6, y: A / 2, s: [2.5, .12, .12], c: hex('#c8ccd2') }], { B: .06, r: .3 }); const De = []; for (let b = 0; b < n; b++) for (let a = 0; a < n; a++) De.push({ x: em + .46, y: (b + .5) * s, z: (a + .5) * s - A / 2, s: [.375, sd, sd], c: bl }); t3.pon(c1, De, { B: Math.min(.03, s * .09), r: .34 });
    /* reja: marco dorado y alambres; al cambiar de tamaño, sale hacia arriba y baja la siguiente */
    const reja = (n, y) => { const s = A / n, l = [], h = A / 2, f = .085; for (const q of [-1, 1]) l.push({ y: y + h + .02, z: q * (h + f), s: [.10, h + f * 2 - .02, f], c: METAL.oro[0] }); l.push({ y: y + A + f, s: [.10, f, h + f * 2], c: METAL.oro[0] }); t3.pon(cj, l, { B: .035, me: 1, r: .2 }); const m = []; for (let i = 1; i < n; i++) m.push({ y: y + h, z: i * s - h, s: [.07, h, .011], c: hex('#dfe3e8') }, { y: y + i * s, s: [.07, .011, h], c: hex('#dfe3e8') }); t3.pon(c1, m, { ...ace, B: .008 }); };
    this.lv.forEach((l, i) => { const tv = this.v, y = (i ? 1 - easeOut((t - this.lv[i - 1].fin - .42 / tv) * tv / .55) : 0) * 6 + (i < this.lv.length - 1 ? easeIn((t - l.fin - .22 / tv) * tv / .40) * 6 : 0); if (y < 5.9) reja(l.n, y); });
    /* guillotina: dos columnas, travesaño y la hoja con su contrapeso */
    const zc = A / 2 + .36, y = this.filo(t), H = 4.35, px = X0 + .02; t3.pon(cj, [-1, 1].map(q => ({ x: px, y: H / 2 - .5, z: q * zc, s: [.075, H / 2 + .5, .075], c: hex('#e4e7ea') })), { B: .05, me: 1, r: .16 }); t3.pon(cj, [{ x: px, y: H + .05, s: [.17, .11, zc + .2], c: this.ac }, { x: px, y: y + .86, s: [.13, .13, zc + .02], c: this.ac }, ...[-1, 1].map(q => ({ x: px, y: y + .86, z: q * zc, s: [.14, .19, .14], c: hex('#34343a') }))], { B: .06, r: .28 });
    t3.pon(t3.malla('hoja', guillotina), [{ x: px, y, s: [.020, .80, zc - .10], c: hex('#e6e9ed') }], { ...ace, r: .16 }); t3.pon(t3.malla('vast', () => Malla.torno([[0, 1], [.06, 1], [.06, -1], [0, -1]], 20)), [{ x: px, y: (H + y + .86) / 2, s: [1, Math.max(.01, (H - y - .86) / 2), 1], c: hex('#e4e7ea') }], { me: 1, r: .14 });
    t3.acaba(); this.letrero(g, this.nu + ' CUBES', -462, 100 * (1 + .07 * (1 - clamp((t - (this.tc ?? -9)) / .25))));
  }
};
