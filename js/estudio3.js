/* estudio3.js: miles de cubos que caen y caen (apartado Prueba). La caída va calculada en tomas/*.bin; aquí cada cubo se guarda sólo mientras se mueve,
   y así caben muchos más y mucho más rato */
'use strict';

const Flujo = {
  /* lee la toma: a = fotograma en que sale cada pieza, du = cuántos fotogramas dura, g = su grupo (color), m = si al acabar desaparece */
  lee(h, u, p) {
    const { N, tot } = h, get = () => { let v = u[p++]; if (v === 254) { v = u[p] | u[p + 1] << 8; p += 2; } return v & 1 ? -((v + 1) >> 1) : v >> 1; }, lista = A => { let q = 0; for (let i = 0; i < N; i++) A[i] = q += get(); return A; };
    h.a = lista(new Int32Array(N)); h.du = lista(new Int32Array(N)); h.g = lista(new Int32Array(N)); h.m = lista(new Uint8Array(N)); const off = h.off = new Int32Array(N + 1); for (let i = 0; i < N; i++) off[i + 1] = off[i] + h.du[i] * 7; const d = h.d = new Int16Array(tot * 7);
    for (let k = 0; k < 7; k++) { let q = 0; for (let i = 0; i < N; i++) d[off[i] + k] = q += get(); for (let i = 0; i < N; i++) d[off[i] + 7 + k] = d[off[i] + k] + get(); for (let i = 0; i < N; i++) for (let j = off[i] + 14 + k, e = off[i + 1]; j < e; j += 7) d[j] = 2 * d[j - 7] - d[j - 14] + get(); }
    return h;
  },
  /* piezas en el instante t de la toma, a la lista de instancias. c: colores por pieza. Devuelve cuántas pone */
  pon(T, t, a, k, max, c) {
    const { N, a: A, du: L, m: M, off, d, KP, s } = T, kp = 1 / KP, F = t * T.fps; let n = 0; if (F < 0) return 0;
    for (let i = 0; i < N && n < max; i++) {
      const v = F - A[i]; if (v < 0) continue; const l = L[i] - 1; if (v >= l && M[i]) continue; let j, e = 0; if (v >= l) j = off[i] + l * 7; else { const f = v | 0; e = v - f; j = off[i] + f * 7; } const o = e > 0 ? 7 : 0; n++;
      const q0 = d[j + 3] + (d[j + 3 + o] - d[j + 3]) * e, q1 = d[j + 4] + (d[j + 4 + o] - d[j + 4]) * e, q2 = d[j + 5] + (d[j + 5 + o] - d[j + 5]) * e, q3 = d[j + 6] + (d[j + 6 + o] - d[j + 6]) * e, z = 1 / (Math.sqrt(q0 * q0 + q1 * q1 + q2 * q2 + q3 * q3) || 1), w = i * 3;
      a[k] = (d[j] + (d[j + o] - d[j]) * e) * kp; a[k + 1] = (d[j + 1] + (d[j + 1 + o] - d[j + 1]) * e) * kp; a[k + 2] = (d[j + 2] + (d[j + 2 + o] - d[j + 2]) * e) * kp; a[k + 3] = 0; a[k + 4] = q0 * z; a[k + 5] = q1 * z; a[k + 6] = q2 * z; a[k + 7] = q3 * z; a[k + 8] = a[k + 9] = a[k + 10] = s; a[k + 11] = 0; a[k + 12] = c[w]; a[k + 13] = c[w + 1]; a[k + 14] = c[w + 2]; a[k + 15] = 1; a[k + 16] = i % 97; a[k + 17] = i % 89; a[k + 18] = 0; a[k + 19] = 0; k += 20;
    } return n;
  },
  /* cubo con los cantos matados y muy pocas caras (44 triángulos): de lejos se ve igual y caben muchos más */
  caja() {
    const v = [], x = [], id = new Map(), ej = [[0, 1, 2], [1, 2, 0], [2, 0, 1]], S = [-1, 1]; for (const [a, b, c] of ej) for (const s of S) for (const t of S) for (const u of S) { const n = [0, 0, 0], e = [0, 0, 0]; n[a] = s; e[a] = s; e[b] = t; e[c] = u; id.set(a + e.join(), v.length / 10); v.push(...n, ...n, ...e, 0); }
    const V = (a, e) => id.get(a + e.join()), p = (a, i, q, j, r, k) => { const e = [0, 0, 0]; e[a] = i; e[q] = j; e[r] = k; return e; };
    for (const [a, b, c] of ej) for (const s of S) { const q = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([t, u]) => V(a, p(a, s, b, t, c, u))); x.push(q[0], q[1], q[2], q[0], q[2], q[3]); }
    for (const [a, b, c] of ej) for (const s of S) for (const t of S) { const A = [-1, 1].map(u => V(a, p(a, s, b, t, c, u))), B = [-1, 1].map(u => V(b, p(a, s, b, t, c, u))); x.push(A[0], A[1], B[1], A[0], B[1], B[0]); }
    for (const s of S) for (const t of S) for (const u of S) x.push(V(0, [s, t, u]), V(1, [s, t, u]), V(2, [s, t, u]));
    /* cada triángulo, mirando hacia fuera */
    const P = i => [0, 1, 2].map(k => v[i * 10 + 6 + k] * .8 + v[i * 10 + k] * .2); for (let i = 0; i < x.length; i += 3) { const [a, b, c] = [P(x[i]), P(x[i + 1]), P(x[i + 2])], g = b.map((q, k) => q - a[k]), w = c.map((q, k) => q - a[k]), n = [g[1] * w[2] - g[2] * w[1], g[2] * w[0] - g[0] * w[2], g[0] * w[1] - g[1] * w[0]]; if (n[0] * (a[0] + b[0] + c[0]) + n[1] * (a[1] + b[1] + c[1]) + n[2] * (a[2] + b[2] + c[2]) < 0) { const q = x[i + 1]; x[i + 1] = x[i + 2]; x[i + 2] = q; } } return { v, x };
  }
};
const cubito3 = t3 => t3.malla('cubito3', Flujo.caja);
