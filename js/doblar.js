/* doblar.js: una máquina de manivela enrolla tiras de materiales distintos entre dos barras. Cada una se dobla a su manera: la seda se arruga, el cobre se queda doblado,
   el muelle se escapa, la madera se astilla. La física va calculada en tomas/dob_*.bin (la tira en sección) y dob_*_p.bin (los trozos de lo que se rompe) */
'use strict';
const DOBLA = {
  seda: { n: 'SILK', d: 5, mat: 'plastico', r: .30, on: .16, c: [['#e8334a', '#ffd98a'], ['#6a4bd6', '#e6dbff'], ['#17a689', '#fff0c9'], ['#f08fb4', '#fff6fa']] },
  papel: { n: 'PAPER', d: 12, mat: 'papel', r: .85, rel: 1, on: .05, c: [['#c99a66'], ['#e9e2d2'], ['#d98f7a'], ['#8fb3c4']] },
  gelatina: { n: 'JELLY', d: 18, mat: 'gelatina', r: .10, on: .02, c: [['#ff3f6a', '#ffb52e'], ['#35c06f', '#d8f04a'], ['#7a4bff', '#ff6fc1'], ['#1fa0ff', '#5fe0d0']] },
  goma: { n: 'RUBBER', d: 30, mat: 'plastico', r: .46, on: .01, c: [['#2b2d33', '#ffb52e'], ['#ff6a3c', '#fff0dc'], ['#2f7bff', '#ffffff'], ['#22b573', '#f4ffe0']] },
  cuero: { n: 'LEATHER', d: 38, mat: 'cuero', r: .42, rel: 1, on: .02, c: [['#8a4a26'], ['#5a2f22'], ['#b5702f'], ['#7a2430'], ['#3f5a46']] },
  cobre: { n: 'COPPER', d: 60, mat: 'acero', r: .24, me: 1, A: [1.2, 46, 46, 0], rel: 1, c: [['#e08a5c'], ['#f0a07a'], ['#d2703f']] },
  muelle: { n: 'SPRING STEEL', d: 75, mat: 'acero', r: .16, me: 1, A: [.8, 60, 60, 0], rel: 1, c: [['#dfe5ec'], ['#8fb0e8']] },
  chocolate: { n: 'CHOCOLATE', d: 82, mat: 'plastico', r: .36, p: 1, c: [['#5a2f1c'], ['#7a4526'], ['#8a5230'], ['#f1dfc0']] },
  madera: { n: 'WOOD', d: 90, mat: 'madera', r: .6, p: 1, rel: 1, c: [['#d9a566'], ['#c07f47'], ['#8a5a38']] },
  cristal: { n: 'GLASS', d: 100, mat: 'cristal', r: .05, p: 1, c: [['#c9efe4'], ['#cfe4ff'], ['#ffe0d0']] }
};
const TALLERES = [['#ffe1cf', '#eab597', 'oro', '#7a3f2a', '#f2ede6'], ['#d9e6f2', '#a3bcd6', 'pl', '#e8334a', '#2b3446'], ['#e4f0e2', '#aecbab', 'oro', '#b5702f', '#365a49'], ['#eadff7', '#c0aae0', 'pl', '#ffb52e', '#4b3a78'], ['#2a2f3d', '#141720', 'oro', '#ff7a4d', '#3b4256'], ['#fff1d0', '#efcb85', 'cobre', '#2f7f86', '#fff8ea']];
const Tira = {
  /* la curva en el instante t: punto, dirección y giro de cada nudo */
  curva(T, t) {
    const { N, nf, D, KP } = T, u = clamp(t * T.fps, 0, nf - 1.001), f = Math.floor(u), al = u - f, A = D[f], B = D[Math.min(nf - 1, f + 1)], X = new Float32Array(N), Y = new Float32Array(N), P = new Float32Array(N * 4); for (let i = 0; i < N; i++) { X[i] = (A[i * 2] + (B[i * 2] - A[i * 2]) * al) / KP; Y[i] = (A[i * 2 + 1] + (B[i * 2 + 1] - A[i * 2 + 1]) * al) / KP; }
    for (let i = 0; i < N; i++) { const a = Math.max(0, i - 1), b = Math.min(N - 1, i + 1), k = i && i < N - 1 ? .25 : 0; P[i * 4] = X[i] * (1 - 2 * k) + (X[a] + X[b]) * k; P[i * 4 + 1] = Y[i] * (1 - 2 * k) + (Y[a] + Y[b]) * k; } for (let i = 0; i < N; i++) { const a = Math.max(0, i - 1) * 4, b = Math.min(N - 1, i + 1) * 4, x = P[b] - P[a], y = P[b + 1] - P[a + 1], l = Math.hypot(x, y) || 1; P[i * 4 + 2] = x / l; P[i * 4 + 3] = y / l; } return P;
  },
  /* tira entera: canto redondeado, con ondas suaves en las telas. col(s, z): color propio; sin él, viaja el sitio de reposo para el dibujo del material */
  malla(T, t, M, col) {
    const P = Tira.curva(T, t), { N, l, h, W } = T, K = M.on ? 14 : 4, r = Math.min(h * .49, .06), R = []; for (const s of [1, -1]) { for (let i = 0; i <= K; i++) R.push([(-1 + 2 * i / K) * (W / 2 - r) * s, h / 2 * s, 0, s]); for (let i = 0; i <= 4; i++) { const a = i / 4 * PI / 2 * 2; R.push([(W / 2 - r + Math.sin(a) * r) * s, (h / 2 - r + Math.cos(a) * r) * s * (h > .1 ? 1 : 1), Math.sin(a) * s, Math.cos(a) * s]); } }
    if (h > r * 2 + .001) for (const q of R) if (q[3] && Math.abs(q[2]) > .01) q[1] = Math.sign(q[3]) * (h / 2 - r) + q[3] * r;
    const n = R.length, v = new Float32Array((N * n + 2 * n) * 10), key = N + '_' + n; let k = 0; const am = M.on || 0, L = (N - 1) * l;
    const pon = (i, q, nx, ny, nz) => { const j = i * 4, x = P[j], y = P[j + 1], tx = P[j + 2], ty = P[j + 3], s = i * l; let o = q[1]; if (am) { const e = Math.abs(s / L * 2 - 1), z = q[0]; o += am * (.10 + .9 * e * e) * (Math.sin(z * 2.6 + s * 1.7 + t * 1.9) * .55 + Math.sin(z * 4.3 - s * 1.1 - t * 1.3 + 2) * .45) * clamp(t * .8); } v[k] = x - ty * o; v[k + 1] = y + tx * o; v[k + 2] = q[0]; v[k + 3] = nx; v[k + 4] = ny; v[k + 5] = nz; if (col) { const c = col(s / L, q[0] / W); v[k + 6] = c[0]; v[k + 7] = c[1]; v[k + 8] = c[2]; } else { v[k + 6] = s; v[k + 7] = q[1]; v[k + 8] = q[0]; } v[k + 9] = 9; k += 10; };
    for (let i = 0; i < N; i++) { const tx = P[i * 4 + 2], ty = P[i * 4 + 3]; for (const q of R) pon(i, q, -ty * q[3], tx * q[3], q[2]); } for (const [i, s] of [[0, -1], [N - 1, 1]]) for (const q of R) pon(i, q, P[i * 4 + 2] * s, P[i * 4 + 3] * s, 0);
    if (am) { /* normales con las ondas */ for (let i = 0; i < N; i++) for (let a = 0; a < n; a++) { if (Math.abs(R[a][3]) < .99) continue; const p = (i * n + a) * 10, b = (i * n + (a % (K + 5) < K ? a + 1 : a - 1)) * 10, c = (Math.min(N - 1, i + 1) * n + a) * 10, d = (Math.max(0, i - 1) * n + a) * 10, ux = v[b] - v[p], uy = v[b + 1] - v[p + 1], uz = v[b + 2] - v[p + 2], wx = v[c] - v[d], wy = v[c + 1] - v[d + 1], wz = v[c + 2] - v[d + 2]; let x = uy * wz - uz * wy, y = uz * wx - ux * wz, z = ux * wy - uy * wx; const m = Math.hypot(x, y, z) || 1, g = x * v[p + 3] + y * v[p + 4] + z * v[p + 5] < 0 ? -1 / m : 1 / m; v[p + 3] = x * g; v[p + 4] = y * g; v[p + 5] = z * g; } }
    let x = Tira['x' + key]; if (!x) { x = []; for (let i = 0; i < N - 1; i++) for (let a = 0; a < n; a++) { const p = i * n + a, b = i * n + (a + 1) % n; x.push(p, b, p + n, b, b + n, p + n); } for (const e of [0, 1]) { const o = (N + e) * n; for (let a = 1; a < n - 1; a++) e ? x.push(o, o + a, o + a + 1) : x.push(o, o + a + 1, o + a); } x = Tira['x' + key] = new Uint32Array(x); } return { v, x };
  },
  /* trozos en reposo: lista de { i, v (largo, grueso, ancho y sus normales), x } */
  trozos(id, T) {
    if (T.Z) return T.Z; const { h, W, L } = T, v = [], x = [], de = [], pone = (i, p, n, r) => { v.push(...p, ...n, ...r); de.push(i); return de.length - 1; };
    T.P.forEach(({ P, c, q, x: as }, i) => {
      const H = as ? .03 : h / 2, res = p => [p[0] + c[0], p[1], p[2] + c[1]];
      if (q) { const f = L / 10, k = W / 3; for (let a = q[0]; a < q[1]; a++) for (let b = q[2]; b < q[3]; b++) { const X = (a + .5) * f - c[0], Z = (b + .5) * k - W / 2 - c[1], A = [[1, -H], [1, -H + .03], [1, H * .15], [.93, H * .30], [.86, H * .82], [.80, H], [.60, H], [.56, H * .88]]; const anillo = (u, y) => [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(e => [X + e[0] * (f / 2 - (1 - u) * .36), y, Z + e[1] * (k / 2 - (1 - u) * .36)]); for (let j = 0; j < A.length - 1; j++) { const p = anillo(...A[j]), r = anillo(...A[j + 1]), du = (A[j][0] - A[j + 1][0]) * .36, dy = A[j + 1][1] - A[j][1], m = Math.hypot(du, dy) || 1; for (let e = 0; e < 4; e++) { const g = (e + 1) % 4, N = [[0, 0, -1], [1, 0, 0], [0, 0, 1], [-1, 0, 0]][e].map(w => w * dy / m), nn = [N[0], du / m, N[2]], o = [p[e], p[g], r[e], r[g]].map(t => pone(i, t, nn, res(t))); x.push(o[0], o[2], o[1], o[1], o[2], o[3]); } } for (const [y, s] of [[A.at(-1), 1], [A[0], -1]]) { const o = anillo(...y).map(t => pone(i, t, [0, s, 0], res(t))); x.push(o[0], o[1], o[2], o[0], o[2], o[3]); } } return; }
      const n = P.length; for (const s of [1, -1]) { const o = pone(i, [0, H * s, 0], [0, s, 0], res([0, H * s, 0])), l = P.map(p => pone(i, [p[0], H * s, p[1]], [0, s, 0], res([p[0], H * s, p[1]]))); for (let a = 0; a < n; a++) x.push(o, l[a], l[(a + 1) % n]); }
      for (let a = 0; a < n; a++) { const p = P[a], b = P[(a + 1) % n], m = Math.hypot(b[0] - p[0], b[1] - p[1]) || 1; let N = [(b[1] - p[1]) / m, 0, (p[0] - b[0]) / m]; if (N[0] * (p[0] + b[0]) + N[2] * (p[1] + b[1]) < 0) N = N.map(w => -w); const o = [[p, H], [b, H], [p, -H], [b, -H]].map(([t, y]) => pone(i, [t[0], y, t[1]], N, res([t[0], y, t[1]]))); x.push(o[0], o[1], o[2], o[1], o[3], o[2]); }
    }); /* cada triángulo mira hacia donde dice su normal; los cantos de dentro no se dibujan hasta que se rompe */
    const xe = [], bo = new Uint8Array(de.length); for (let a = 0; a < x.length; a += 3) { const [p, q, r] = [x[a] * 9, x[a + 1] * 9, x[a + 2] * 9], u = [0, 1, 2].map(e => v[q + e] - v[p + e]), w = [0, 1, 2].map(e => v[r + e] - v[p + e]); if ((u[1] * w[2] - u[2] * w[1]) * v[p + 3] + (u[2] * w[0] - u[0] * w[2]) * v[p + 4] + (u[0] * w[1] - u[1] * w[0]) * v[p + 5] < 0) { const m = x[a + 1]; x[a + 1] = x[a + 2]; x[a + 2] = m; } const can = Math.abs(v[p + 4]) < .01, fu = [p, q, r].every(e => v[e + 6] < .004 || v[e + 6] > L - .004) || [p, q, r].every(e => Math.abs(v[e + 8]) > W / 2 - .004); if (can) for (const e of [0, 1, 2]) bo[x[a + e]] = 1; if (T.P[0].q || !can || fu) xe.push(x[a], x[a + 1], x[a + 2]); }
    return T.Z = { v: Float32Array.from(v), x: new Uint32Array(x), xe: new Uint32Array(xe), de, bo };
  },
  /* los trozos: antes de romperse siguen la curva de la tira; después, cada uno con su giro */
  rotos(id, T, Q, t, co, ca) {
    const Z = Tira.trozos(id, Q), n = Z.de.length, v = new Float32Array(n * 10), tr = T.tr, w9 = (k, i) => { const e = ca && Z.bo[i / 9]; if (e) { v[k + 6] = ca[0]; v[k + 7] = ca[1]; v[k + 8] = ca[2]; v[k + 9] = 10; return; } if (co) { v[k + 6] = co[0]; v[k + 7] = co[1]; v[k + 8] = co[2]; } else { v[k + 6] = Z.v[i + 6]; v[k + 7] = Z.v[i + 7]; v[k + 8] = Z.v[i + 8]; } v[k + 9] = 9; };
    if (t < tr) { const P = Tira.curva(T, t), { N, l } = T; for (let i = 0, k = 0, j = 0; i < n; i++, k += 10, j += 9) { const u = clamp(Z.v[j + 6] / l, 0, N - 1.001), f = Math.floor(u), a = u - f, p = f * 4, L = m => P[p + m] + (P[p + 4 + m] - P[p + m]) * a, tx = L(2), ty = L(3), o = Z.v[j + 1]; v[k] = L(0) - ty * o; v[k + 1] = L(1) + tx * o; v[k + 2] = Z.v[j + 8]; const a0 = Z.v[j + 3], a1 = Z.v[j + 4]; v[k + 3] = tx * a0 - ty * a1; v[k + 4] = ty * a0 + tx * a1; v[k + 5] = Z.v[j + 5]; w9(k, j); } return { v, x: Z.xe, k: 'e' }; }
    const { D, nf, KP, KQ, N } = Q, u = clamp((t - tr) * Q.fps, 0, nf - 1.001), f = Math.floor(u), al = u - f, A = D[f], B = D[Math.min(nf - 1, f + 1)], M = []; for (let i = 0; i < N; i++) { const j = i * 7, g = m => A[j + m] + (B[j + m] - A[j + m]) * al; let [x, y, z, w] = [g(3), g(4), g(5), g(6)]; const m = 1 / (Math.hypot(x, y, z, w) || 1); x *= m; y *= m; z *= m; w *= m; M.push([g(0) / KP, g(1) / KP, g(2) / KP, 1 - 2 * (y * y + z * z), 2 * (x * y - z * w), 2 * (x * z + y * w), 2 * (x * y + z * w), 1 - 2 * (x * x + z * z), 2 * (y * z - x * w), 2 * (x * z - y * w), 2 * (y * z + x * w), 1 - 2 * (x * x + y * y)]); }
    for (let i = 0, k = 0, j = 0; i < n; i++, k += 10, j += 9) { const m = M[Z.de[i]]; for (let e = 0; e < 3; e++) { const a = m[3 + e * 3], b = m[4 + e * 3], c = m[5 + e * 3]; v[k + e] = m[e] + a * Z.v[j] + b * Z.v[j + 1] + c * Z.v[j + 2]; v[k + 3 + e] = a * Z.v[j + 3] + b * Z.v[j + 4] + c * Z.v[j + 5]; } w9(k, j); } return { v, x: Z.x, k: 'r' };
  }
};
SCENES.doblar = class extends Estudio {
  init() {
    const { R } = this; this.v = this.o('v', () => 1); this.gi = R.pick([1, -1]); const mz = this.o('mz', () => 'mezcla'), P = this.P = R.pick(TALLERES), a = hex(P[0]), b = hex(P[1]), lum = a[0] * .3 + a[1] * .59 + a[2] * .11, coge = (l, n) => { l = l.slice(); const o = []; while (o.length < n && l.length) o.push(l.splice(R.i(0, l.length - 1), 1)[0]); return o; };
    const L = (mz === 'blandos' ? ['seda', 'papel', 'gelatina', 'goma', 'cuero'] : mz === 'duros' ? ['cobre', 'muelle', 'chocolate', 'madera', 'cristal'] : mz === 'todos' ? Object.keys(DOBLA) : [...coge(['seda', 'papel', 'cuero'], 2), ...coge(['gelatina', 'goma'], 1), ...coge(['cobre', 'muelle'], 1), ...coge(['chocolate', 'madera', 'cristal'], 2)]).sort((x, y) => DOBLA[x].d - DOBLA[y].d);
    this.luces({ bg0: a, bg1: b, cielo: mixL([.66, .68, .74], a, .3), tierra: mixL(b, [.45, .44, .46], .4), kc: [2.8, 2.7, 2.55], osc: lum < .5, bloom: .12 }); this.sitio3(this.gi * .9); let t = 0; this.TR = L.map(m => { const M = DOBLA[m], x = { m, M, a: t, t0: .18, d: (M.p ? 3.1 : 4.05) / this.v, c: R.pick(M.c).map(hex) }; t += x.d; return x; }); this.endT = t; this.fadeT = .001; this.pide(...L.map(m => 'dob_' + m), ...L.filter(m => DOBLA[m].p).map(m => 'dob_' + m + '_p'));
  }
  monta3(L) { let k = this.TR.length; for (const S of this.TR) if (S.M.p) S.Q = L[k++]; }
  tramo(t) { let i = 0; while (i < this.TR.length - 1 && t >= this.TR[i + 1].a) i++; return i; }
  /* cada media vuelta, un gesto del material: tela, papel, cuero, chapa… Lo que se rompe cruje antes, se parte y caen los trozos */
  suena3(S, T) {
    const c = f => T.a.findIndex(a => a > f) / T.fps, G = [], m = S.m, g = (t, n, v, r = 1) => { if (t > 0) G.push([t, { n, v, r }, 0]); }, Q = S.Q;
    if (!Q) { [.55, 3.6, 6.6, 9.3].forEach((a, i) => g(c(a), 'd' + m, [.62, .85, 1, .8][i], [1, 1.03, .97, .95][i])); if (m === 'gelatina') { G.length = 0; [.55, 3.2, 6.2, 9.2].forEach((a, i) => g(c(a), 'estruja', [.30, .38, .42, .34][i], .94)); g(3.45, 'plaf', .5); } if (m === 'muelle') { let f = 100; while (f < T.ev.length - 1 && !(T.ev[f][2] < .05 && T.ev[f - 8][2] > 1)) f++; g(f / T.fps, 'dboing', .8); } return G.sort((a, b) => a[0] - b[0]); }
    const tr = T.tr, M = { madera: ['drompem', 1, 'dastilla', .55, .13, 26], cristal: ['dcristal', 1, 'dtrizas', .6, .10, 40], chocolate: ['dchoco', 1, 'dchoco', .42, .16, 20] }[m]; if (m === 'madera') g(tr - .86, 'dmadera', .7); g(tr, M[0], M[1]); if (m === 'madera') g(tr + .09, 'dastilla', .6, .9);
    for (const [t, q] of this.golpes(Q, f => f < 5 ? 0 : Q.ev[f][0], 1.2, M[4])) { const v = Math.min(1, .25 + .75 * Math.sqrt(q / M[5])); g(tr + t, M[2], M[3] * v, 1 - .16 * v); if (q > 6 && m !== 'cristal') g(tr + t + .001, 'pluf', .30 * v, 1.1); } return G.sort((a, b) => a[0] - b[0]);
  }
  update(dt) {
    if (!this.listo) return; const i = this.tramo(this.t), S = this.TR[i], G = S.G || (S.G = this.suena3(S, this.TT[i])); this.toca('d' + i, G, (this.t - S.a) * this.v + S.t0, this.v, (q, x, en) => this.so(q.n, q.v, 0, q.r * this.R.r(.97, 1.03), q.n === 'estruja' ? 1.1 : 0, en));
  }
  maquina(t3, a, h) {
    const P = this.P, G = { C: [0, 3.75], rp: .14, sp: .46, yg: 1.45, ya: 6.05, rg: .12 }, W = 2.3, [cj] = mallas(t3), h2 = Math.SQRT1_2, qz = [h2, 0, 0, h2], gz = -a, qa = [0, 0, Math.sin(gz / 2), Math.cos(gz / 2)], qm = (p, q) => [p[3] * q[0] + p[0] * q[3] + p[1] * q[2] - p[2] * q[1], p[3] * q[1] - p[0] * q[2] + p[1] * q[3] + p[2] * q[0], p[3] * q[2] + p[0] * q[1] - p[1] * q[0] + p[2] * q[3], p[3] * q[3] - p[0] * q[0] - p[1] * q[1] - p[2] * q[2]], q = qm(qa, qz), ca = Math.cos(gz), sa = Math.sin(gz), en = (x, y, z) => ({ x: G.C[0] + ca * x - sa * y, y: G.C[1] + sa * x + ca * y, z });
    const me = { mat: 'plastico', r: .20, me: 1 }, ac = { mat: 'plastico', r: .13, me: 1 }, la = { mat: 'plastico', r: .24 }, OR = hex(METAL3[P[2]] || '#dd8d62'), PL = hex(METAL3.pl), PI2 = hex(P[4]), KN = hex(P[3]), zd = -W / 2 - .36, cil = t3.malla('cilD', () => Malla.torno([[0, -1, 1], [.93, -1], [1, -.985], [1, .985], [.93, 1], [0, 1]], 48));
    t3.pon(t3.malla('discoD', () => Malla.torno([[0, -.09, 1], [1.0, -.09], [1.07, -.05], [1.07, .05], [1.0, .09], [.90, .09], [.88, .06], [.72, .06], [.70, .09], [.24, .09], [.20, .13], [0, .13]], 96)), [{ ...en(0, 0, zd), q, c: OR }], me);
    t3.pon(t3.malla('bolaT', () => Malla.esfera(28, 18)), [0, 1, 2, 3, 4, 5, 6, 7].map(i => ({ ...en(Math.cos(i * PI / 4) * .80, Math.sin(i * PI / 4) * .80, zd + .075), s: .05, c: PL })), ac);
    const lp = W / 2 + .30, zp = (zd + lp) / 2; t3.pon(cil, [1, -1].map(g => ({ ...en(G.sp * g, 0, zp), q, s: [G.rp, (lp - zd) / 2, G.rp], c: PL })), ac); t3.pon(t3.malla('bolaT'), [1, -1].map(g => ({ ...en(G.sp * g, 0, lp), s: [G.rp * 1.22, G.rp * 1.22, G.rp * .8], c: OR })), me);
    /* poste, brazos y rodillos de guía */
    const zc = zd - .42, zr = -W / 2 - .12; t3.pon(cj, [{ y: 3.25, z: zc, s: [.20, 3.15, .15], c: PI2 }, { y: .13, z: zc + .02, s: [1.15, .13, .62], c: PI2 }], { ...la, B: .05 }); for (const y of [G.yg, G.ya]) t3.pon(cj, [{ y, z: (zc + zr) / 2 - .05, s: [.13, .13, (zr - zc) / 2], c: PI2 }, { y, z: zr, s: [.40, .19, .07], c: PI2 }], { ...la, B: .04 });
    const xr = h / 2 + G.rg + .03; t3.pon(cil, [G.yg, G.ya].flatMap(y => [1, -1].map(g => ({ x: g * xr, y, z: .02, q: qz, s: [G.rg, W / 2 + .14, G.rg], c: PL }))), ac); t3.pon(t3.malla('bolaT'), [G.yg, G.ya].flatMap(y => [1, -1].map(g => ({ x: g * xr, y, z: W / 2 + .17, s: [.145, .145, .06], c: OR }))), me);
    /* eje y manivela por detrás */
    const zm = zc - .34; t3.pon(cil, [{ ...en(0, 0, (zd + zm) / 2), q, s: [.13, (zd - zm) / 2 + .1, .13], c: PL }, { ...en(1.62, 0, zm - .10), q, s: [.05, .14, .05], c: PL }], ac); t3.pon(cj, [{ ...en(.80, 0, zm), q: qa, s: [.98, .115, .06], c: OR }], { ...me, B: .05 }); t3.pon(t3.malla('pomoD', () => Malla.torno([[0, -.36, 1], [.14, -.35], [.20, -.28], [.22, -.12], [.18, .06], [.13, .20], [.15, .28], [0, .30]], 40)), [{ ...en(1.62, 0, zm - .50), q, c: KN }], { mat: 'plastico', r: .22 });
  }
  render(g) {
    const t3 = Tres.de(g), t = this.td(g); this.cam(g); if (!this.listo) return; const i = this.tramo(t), S = this.TR[i], T = this.TT[i], M = S.M, D = 20.9, el = .13, cy = 4.2;
    Revelado.foto(t3, g, (t3, d) => {
      const tt = Math.max(S.a, t - d), a = this.gi * (.92 + .10 * Math.sin(t / this.endT * 5)), u = (tt - S.a) * this.v + S.t0, f = clamp(u * 60, 0, T.a.length - 1.001), k = Math.floor(f); t3.empieza({ ...this.F0, ojo: [Math.sin(a) * Math.cos(el) * D, cy + Math.sin(el) * D, Math.cos(a) * Math.cos(el) * D], centro: [0, cy, -.3], campo: 29, R: 5.6, C: [0, 2.6, 0], luz: [this.gi * .75, 1.05, .75], ao: .95, blando: 1.3, banda: .5 });
      this.lugar3(t3, tt); this.maquina(t3, lerp(T.a[k], T.a[k + 1], f - k), T.h); const [c, c2] = S.c, op = { mat: M.mat, r: M.r, me: M.me || 0, A: M.A, rel: M.rel || 0 }; let m;
      if (M.p) { m = Tira.rotos(S.m, T, S.Q, u, M.mat !== 'madera' ? c : null, M.mat === 'cristal' ? mixL(mul(c, .55), [.05, .42, .32], .45) : null); if (M.mat === 'cristal') Object.assign(op, { al: .999, sin: 1, nz: 1 }); }
      else m = Tira.malla(T, u, M, c2 ? S.m === 'gelatina' ? s => mixL(c, c2, s) : S.m === 'seda' ? (s, z) => Math.abs(z) > .40 && Math.abs(z) < .46 || s < .015 || s > .985 ? c2 : c : (s, z) => Math.abs(z) > .30 && Math.abs(z) < .37 ? c2 : c : null);
      t3.pon(t3.viva('tiraD' + S.m + (m.k || ''), m.v, m.x), [{ c }], op);
    }, { foco: D - .5, ap: .02, mx: .009 });
    this.cartel(g, M.n, (M.n.length > 9 ? 84 : 104) * (1 + .10 * Math.exp(-(t - S.a) * 9)));
  }
};
