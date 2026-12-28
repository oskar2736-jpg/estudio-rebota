/* progre.js: progresiones de «Prueba»: lo mismo una y otra vez, cada vez en trozos más pequeños. La física va calculada en tomas/pro_*.bin */
const cuentaP = n => 'x' + String(n).replace(/(?=\d{3}$)/, n > 999 ? ',' : '');
class Progre extends Estudio {
  /* tr: [cubos por lado, segundos]; esp: lo que espera arriba antes de caer */
  monta(P, tr, tomas, esp = 0) { const { R } = this, a = hex(P[0]), b = hex(P[1]), lum = a[0] * .3 + a[1] * .59 + a[2] * .11; this.v = this.o('v', () => 1); this.gi = R.pick([1, -1]); this.an = R.r(-.10, .10); this.az = R.i(1, 1e9); this.esp = esp; this.luces({ bg0: a, bg1: b, cielo: mixL([.64, .67, .74], a, .3), tierra: mixL(b, [.42, .42, .45], .45), kc: [2.9, 2.8, 2.65], osc: lum < .5, bloom: .12 }); this.sitio3(this.gi * (.5 + this.an)); let t = 0; this.TR = tr.map(([n, d]) => { const x = { n, a: t, d: (d + esp) / this.v }; t += x.d; return x; }); this.endT = t; this.fadeT = .001; this.pide(...tr.map(([n]) => tomas + n)); }
  tramo(t) { let i = 0; while (i < this.TR.length - 1 && t >= this.TR[i + 1].a) i++; return i; }
  /* color de cada cubo según dónde está en el bloque */
  bloque(L) { const C = this.P[2].map(hex), m = C.length, dib = this.R.pick(m > 3 ? ['capas', 'capas', 'mezcla'] : ['capas', 'damero', 'diagonal', 'dentro']); this.col = L.map(T => { const { N, n } = T, c = new Float32Array(N * 3), h = new RNG(this.az); let q = 0; for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) for (let k = 0; k < n; k++) { const u = (i + .5) / n, v = (j + .5) / n, w = (k + .5) / n, g = Math.min(n, 4), e = dib === 'capas' ? (1 - v) * m * .999 : dib === 'mezcla' ? h.i(0, m - 1) : dib === 'diagonal' ? (u + v + w) / 3 * m * .999 : dib === 'dentro' ? Math.max(Math.abs(u - .5), Math.abs(v - .5), Math.abs(w - .5)) * 2 * m * .999 : (Math.floor(u * g) + Math.floor(v * g) + Math.floor(w * g)) % m, p = C[Math.floor(e)], z = 1 + (h.n() - .5) * .10; for (const k of p) c[q++] = k * z; } return c; }); }
  /* teclas hondas y blandas; con muchos, una lluvia cada vez más fina */
  update(dt) {
    if (!this.listo) return; const i = this.tramo(this.t), S = this.TR[i], T = this.TT[i], u = (this.t - S.a) * this.v - this.esp, n = T.N, G = T.G || (T.G = this.golpes(T, f => T.ev[f][0], n < 9 ? .06 : n < 130 ? .12 : .5, n < 130 ? .13 : .17, f => T.ev[f][2]));
    this.toca(i, G, u, this.v, (q, x, en) => this.so('tecla', clamp(.12 + .5 * Math.pow(q, .6), .12, .8) * (n > 400 ? .5 : n > 60 ? .7 : 1) * (T.bo ? 1.05 : 1.3), x, (n < 2 ? .58 : n < 30 ? .70 : n < 130 ? .82 : .95) * this.R.r(.97, 1.03), 0, en));
    if (T.bo) { const H = T.H || (T.H = this.golpes(T, f => T.ev[f][3], .8, .2, f => T.bo[f][0])); this.toca('b' + i, H, u, this.v, (q, x, en) => this.so('tecla', clamp(.2 + q * .05, .2, .8), x, .52, 0, en)); }
    const e = this.ev(T, u); if (n > 60 && e > .004) this.cama(n > 3000 ? 'granitos' : 'teclas', (T.bo ? .95 : 1.2) * Math.pow(Math.min(1, e / 1.5), .5), 2, 0, n > 7500 ? 1.05 : n > 3000 ? .95 : n > 1500 ? 1.1 : .92);
  }
  /* cámara, sitio y cubos; mas(t3, u, T): lo propio de cada modo */
  escena(g, { D, el, cy, R = 5.6, B = .10 }, mas) {
    const t3 = Tres.de(g), t = this.td(g); this.cam(g); if (!this.listo) return; const i = this.tramo(t), S = this.TR[i], T = this.TT[i], [cj, c1] = mallas(t3);
    Revelado.foto(t3, g, (t3, d) => {
      const tt = Math.max(S.a, t - d), a = this.gi * (.5 + this.an) + .12 * (t / this.endT - .5) * this.gi, u = Math.max(0, (tt - S.a) * this.v - this.esp); t3.empieza({ ...this.F0, ojo: [Math.sin(a) * Math.cos(el) * D, cy + Math.sin(el) * D, Math.cos(a) * Math.cos(el) * D], centro: [0, cy, 0], campo: 29, R, C: [0, 1.8, 0], luz: [Math.sin(a - .55) * .75, 1.1, Math.cos(a - .55) * .75], ao: .95, blando: 1.3, banda: .5 });
      this.lugar3(t3, tt); const n0 = t3.ni || 0, n = Toma.pon(T, u, t3.ia, n0 * 20, t3.cap - n0, { s: [T.s, T.s, T.s], c: this.col[i], y0: -1 }); t3.ni = n0 + n; t3.L.push({ m: T.N > 3000 ? cubito3(t3) : T.N > 400 ? c1 : cj, i: n0, n, k: { mat: 'plastico', r: .2, B: T.s * B } }); mas(t3, u, T);
    }, { foco: D - .8, ap: .022, mx: .009 });
    this.cartel(g, cuentaP(T.N), 112 * (1 + .10 * Math.exp(-(t - S.a) * 9)));
  }
}
/* ===== No cabe en el vaso: entero se queda arriba; en miles de cubitos se vierte como el agua ===== */
SCENES.vaso = class extends Progre {
  init() { this.P = this.R.pick(CUBERIAS); this.ar = this.R.pick(['oro', 'pl']); this.monta(this.P, [[1, 1.9], [2, 2.1], [3, 2.2], [5, 2.5], [8, 2.9], [13, 3.5], [20, 5.2]], 'pro_vaso_'); }
  monta3(L) { this.bloque(L); }
  render(g) { this.escena(g, { D: 19, el: .15, cy: 3.55 }, (t3, u, T) => { const [a, b, H] = T.va, OR = hex(METAL3[this.ar]), met = { mat: 'plastico', r: .16, me: 1 }; t3.pon(t3.malla('toroVa', () => toro3(a + .06, .07)), [{ y: .07, c: OR }], met); t3.pon(t3.malla('toroVb', () => toro3(b + .02, .042)), [{ y: H + .10, c: OR }], met); t3.pon(t3.malla('vasoP', () => Malla.torno([[0, .02, 1], [a + .03, .02], [a + .06, .06], [b + .06, H + .06], [b + .02, H + .10], [b - .015, H + .06], [a - .02, .09]], 96)), [{ c: [.92, .98, 1] }], { mat: 'cristal', al: .999, sin: 1, nz: 1 }); }); }
};
/* ===== Bola contra bloque: la misma bola cae sobre el mismo bloque, cada vez más deshecho ===== */
SCENES.impacto = class extends Progre {
  init() { this.P = this.R.pick(CUBERIAS); this.monta(this.P, [[1, 1.9], [2, 1.9], [4, 2.1], [8, 2.5], [14, 3.0], [20, 3.7], [25, 5.2]], 'pro_bola_'); }
  monta3(L) { this.bloque(L); }
  render(g) { const P = this.P; this.escena(g, { D: 20.5, el: .17, cy: 3.6 }, (t3, u, T) => { const f = clamp(u * T.fps, 0, T.bo.length - 1.001), i = Math.floor(f), k = f - i, A = T.bo[i], B = T.bo[i + 1], q = A.map((v, j) => v + (B[j] - v) * k); if (q[1] > -1) t3.pon(t3.malla('bolaG', () => Malla.esfera(64, 40)), [{ x: q[0], y: q[1], z: q[2], s: T.rb, c: hex(P[3]) }], { mat: 'plastico', r: P[4] ? .16 : .3, me: P[4] }); }); }
};
/* ===== De bloque a figura: en cada caída hay más cubos y la figura se reconoce mejor ===== */
/* por figura, sus combinaciones: [fondo arriba, fondo abajo, colores 1…4] */
const FIGURAS3 = {
  corazon: [['#ffd9e2', '#f2a9bb', ['#e3122f', '#ffd9e0', '#ff4d6a', '#a80a2a']], ['#2a1238', '#150820', ['#ff3d8b', '#ffe0ee', '#ff86b8', '#b51f8a']], ['#eae4f7', '#c3b4e6', ['#7a3cff', '#e6dbff', '#b06bff', '#3f22c9']], ['#fff0d6', '#f2cf9a', ['#ff6a2b', '#fff0cf', '#ffb02e', '#e8243c']], ['#20222a', '#0e0f13', ['#f0a52c', '#fff6d8', '#ffd25e', '#c2701a']]],
  pato: [['#bfe6f5', '#86c6e0', ['#ffc81f', '#ff7a1a', '#1c1f2b', '#ffb000']], ['#e6f2dc', '#b5d49c', ['#ffffff', '#ff8a1c', '#1c1f2b', '#dfe6ec']], ['#ffe3ec', '#f3b3c8', ['#ff8fb8', '#ffb01f', '#1c1f2b', '#ff6fa3']], ['#27346b', '#141a38', ['#48d1c5', '#ff9a3c', '#10131f', '#23b3a8']]],
  cohete: [['#27346b', '#141a38', ['#f4f6fa', '#f23b3b', '#2b2f38', '#4cc3ff']], ['#f1e7dc', '#d9c7b6', ['#ffffff', '#ff7a1a', '#3a3d45', '#1fa0ff']], ['#20222a', '#0e0f13', ['#ffd24a', '#7a3cff', '#2b2f38', '#6ff0e0']], ['#dff1ee', '#a9d6cf', ['#ffffff', '#00a78e', '#34383f', '#ffcf3a']]],
};
SCENES.figura = class extends Progre {
  init() { this.fi = this.o('fi', () => this.R.pick(Object.keys(FIGURAS3))); this.P = this.R.pick(FIGURAS3[this.fi]); this.monta(this.P, [[1, 1.7], [3, 1.7], [6, 1.9], [10, 2.3], [16, 2.7], [22, 3.3], [30, 4.8]], 'pro_' + this.fi + '_', .5); }
  monta3(L) { const C = this.P[2].map(hex); this.col = L.map(T => { const c = new Float32Array(T.N * 3), h = new RNG(this.az); for (let i = 0; i < T.N; i++) { const p = C[(T.pal ? +T.pal[i] : 1) - 1] || C[0], z = 1 + (h.n() - .5) * .10; for (let k = 0; k < 3; k++) c[i * 3 + k] = p[k] * z; } return c; }); }
  render(g) { this.escena(g, { D: 18.6, el: .15, cy: 3.35 }, () => {}); }
};
