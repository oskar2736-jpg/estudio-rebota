'use strict';
/* Más piezas para «Encaje exacto»: formas abstractas. Cada una se describe con una familia (aspas, anillos o panal);
   por debajo de y=0 está lo que entra en la mesa (hasta -D) y por encima, la escultura.
   k: radianes que gira por unidad de altura → entra atornillándose. df(y) = [giro, escala] */
(() => {
  const q = (sim, n) => ({ sim, e: [.46, .33, .20, .10].map(v => Math.round(v * sim * 5) / 10).concat(0), H0: 5.2, R: 1.5, fam: n }), S = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  const N = {
    remolino: { ...q(90, 'aspas'), n: 4, pf: .85, r0: .26, fi: r => 1.75 * Math.pow(r, .8), top: u => 1.15 - 1.0 * Math.pow(u, .6), pu: .5, np: 26 },
    oleaje: { ...q(45, 'aspas'), n: 8, pf: .90, r0: .34, fi: r => .20 * Math.sin(r * 7.4) / (.4 + r), top: u => .34 + .22 * Math.cos(u * 9), np: 30 },
    rayos: { ...q(60, 'aspas'), n: 6, pf: .95, r0: .32, fi: r => { const t = (r * 2.4) % 1; return .20 * (Math.abs(t - .5) * 4 - 1) / (.35 + r); }, top: u => .20 + .75 * (1 - u), np: 30 },
    tornillo: { ...q(72, 'aspas'), n: 5, pf: 1.25, r0: .34, fi: () => 0, top: u => 1.15 - .25 * u, k: 1.05, sc: y => 1 - .62 * S(0, 1.25, y), np: 14 },
    broca: { ...q(180, 'aspas'), n: 2, pf: 1.32, R: 1.12, r0: .20, fi: () => 0, top: u => 1.55 - .1 * u, k: 1.75, sc: y => 1 - .75 * S(.1, 1.7, y), np: 14 },
    trenza: { ...q(120, 'aspas'), n: 3, pf: 1.25, R: 1.40, r0: .24, fi: r => .55 * r * r - .3 * r, top: u => 1.35 - .35 * u * u, k: -1.25, sc: y => 1 - .5 * S(0, .6, y) + .32 * S(.6, 1.35, y), np: 18 },
    flor: { ...q(60, 'anillos'), pf: .95, nr: 5, r: (k, a) => (.30 + .235 * k) * (1 + .13 * Math.cos(6 * a)), h: [1.05, .82, .60, .38, .16], tw: .55, sc: y => 1 - .10 * y },
    estrella: { ...q(72, 'anillos'), pf: .95, nr: 5, r: (k, a) => { const t = Math.asin(.985 * Math.cos(2.5 * a)) / 1.5708; return (.27 + .235 * k) * (.80 + .36 * Math.abs(t)); }, h: [.18, .36, .54, .72, .90], tw: .30, sc: y => 1 - .16 * y },
    vortice: { ...q(90, 'anillos'), pf: .95, nr: 5, r: (k, a) => { const b = a - k * .30, c = Math.abs(Math.cos(b)), s = Math.abs(Math.sin(b)); return (.24 + .205 * k) * Math.pow(c ** 5 + s ** 5, -.2); }, h: [1.15, .92, .69, .46, .23], tw: 0, sc: () => 1 },
    laberinto: { ...q(360, 'anillos'), pf: .95, nr: 5, r: (k, a) => (.27 + .222 * k) * (1 + .10 * Math.cos(2 * a + .6) + .08 * Math.cos(3 * a + 2 + k * .22) + .045 * Math.cos(5 * a - 1)), h: [.30, .85, .45, .65, .20], tw: -.35, sc: y => 1 - .06 * y },
    cruces: { ...q(90, 'anillos'), pf: .95, nr: 5, r: (k, a) => (.29 + .225 * k) * (1 + .15 * Math.cos(4 * a) + .03 * Math.cos(8 * a)), h: [.95, .30, .75, .30, .55], tw: .9, sc: y => 1 - .12 * y },
    panal: { ...q(60, 'panal'), pf: .95, p: .215 }
  };
  Object.assign(Traba.F, N); const crea = Traba.crea, mesa = Traba.mesa, alma = Traba.alma, TA = Math.PI * 2;
  Traba.crea = id => { const F = Traba.F[id]; if (!F || !F.fam) return crea.call(Traba, id);
    const T = { id, ...F }, g = Traba.HU, P = [], M = [], G = [], D = T.pf, f0 = -D + .02, m1 = -.004, m0 = -D - .02; T.yi = D; T.yf = 0; T.hb = D; const k = T.k || 0;
    T.df = y => [k ? k * y : (T.tw || 0) * Math.max(0, y - .1) + (T.pu || 0) * Math.max(0, y), y > 0 && T.sc ? T.sc(y) : 1];
    if (T.fam === 'aspas') {
      const da = Math.PI / T.n, dl = r => { const d = (T.fi(r + .004) - T.fi(r - .004)) / .008 * r; return Math.sqrt(1 + d * d); };
      for (let j = 0; j < 2 * T.n; j++) { const A = [], B = [], p = j % 2 === 0; for (let i = 0; i <= T.np; i++) { const u = i / T.np, r = T.r0 - .02 + (T.R - T.r0 + .02 - g) * u, a = (j + .5) * da + T.fi(r), w = da / 2 - g * dl(r) / r, y1 = p ? T.top(u) : m1, y0 = p ? f0 : m0; A.push([Math.cos(a - w) * r, Math.sin(a - w) * r, y1, y0]); B.push([Math.cos(a + w) * r, Math.sin(a + w) * r, y1, y0]); if (i === T.np) for (let e = 1; e <= 9; e++) { const v = w * (1 - e / 9), c = [y1, y0]; A.push([Math.cos(a - v) * r, Math.sin(a - v) * r, ...c]); B.push([Math.cos(a + v) * r, Math.sin(a + v) * r, ...c]); } } (p ? P : M).push({ A, B, sp: T.np, arc: T.np }); }
    } else if (T.fam === 'anillos') {
      const n = 144, bo = (k, s) => [...Array(n + 1)].map((_, i) => { const f = a => { const r = T.r(k, a); return [Math.cos(a) * r, Math.sin(a) * r]; }, a = (i % n) / n * TA, p = f(a), u = f(a + .01), v = f(a - .01), x = u[0] - v[0], z = u[1] - v[1], l = Math.hypot(x, z); return [p[0] + z / l * s, p[1] - x / l * s]; }), ci = r => [...Array(n + 1)].map((_, i) => { const a = (i % n) / n * TA; return [Math.cos(a) * r, Math.sin(a) * r]; });
      const cel = (a, b, y1, y0) => ({ A: a.map(p => [...p, y1, y0]), B: b.map(p => [...p, y1, y0]), sp: 30, ce: 1 });
      for (let k = 0; k < T.nr; k++) { const p = k % 2 === 0, a = k ? bo(k, p ? g : -.0) : ci(.05); (p ? P : M).push(cel(k ? bo(k, g) : ci(.05), bo(k + 1, -g), p ? .05 : m1, p ? f0 : m0)); (p ? P : G).push(cel(k ? bo(k, .012) : ci(.05), bo(k + 1, -.012), .1 + T.h[k], .09)); }
      M.push(cel(bo(T.nr, g), ci(T.R + .04), m1, m0)); T.tap = [cel(ci(.05), bo(T.nr, -g), .115, .004)];
    } else {
      const s = T.p, h = s / Math.sqrt(3) * 1.0, m = Math.ceil(T.R / s) + 1;
      for (let i = -m; i <= m; i++) for (let j = -m; j <= m; j++) { const x = (i + j / 2) * s, z = j * s * .8660254, c = ((i - j) % 3 + 3) % 3, d = Math.hypot(x, z); if (d + h > T.R) continue; const v = [...Array(6)].map((_, e) => { const a = (e + .5) * TA / 6, r = h - g / .866; return [x + Math.cos(a) * r, z + Math.sin(a) * r]; }), p = c === 0, y1 = p ? .35 + .55 * (.5 + .5 * Math.cos(d * 4.6)) : m1, y0 = p ? f0 : m0, K = e => [...v[e], y1, y0]; (p ? P : M).push({ A: [0, 1, 2].map(K), B: [5, 4, 3].map(K), sp: 1 }); }
    }
    T.P = P; T.M = M; T.G = undefined; T.GO = G; return T; };
  /* deforma una malla: la corta en rebanadas y gira y encoge cada altura */
  Traba.tuerce = (m, df, y0 = -9, paso = .09) => {
    const V = [], X = [], P = i => m.v.slice(i * 10, i * 10 + 10), mk = new Map(), mz = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t), T = [];
    for (let i = 0; i < m.x.length; i += 3) { let L = [P(m.x[i]), P(m.x[i + 1]), P(m.x[i + 2])]; const y1 = Math.max(...L.map(p => p[1])); let y = Math.max(y0, (Math.floor(Math.min(...L.map(p => p[1])) / paso + 1e-6) + 1) * paso); for (; y < y1 - 1e-5 && L.length > 2; y += paso) { const a = [], b = []; L.forEach((p, i) => { const q = L[(i + 1) % L.length], s = p[1] - y, t = q[1] - y; if (s <= 0) a.push(p); if (s >= 0) b.push(p); if (s * t < 0) { const c = mz(p, q, s / (s - t)); a.push(c); b.push(c); } }); for (let i = 2; i < a.length; i++) T.push([a[0], a[i - 1], a[i]]); L = b; } for (let i = 2; i < L.length; i++) T.push([L[0], L[i - 1], L[i]]); }
    const f = (x, y, z) => { const [a, s] = df(y), c = Math.cos(a) * s, e = Math.sin(a) * s; return [x * c - z * e, y, x * e + z * c]; };
    for (const t of T) for (const p of t) { const k = p.slice(0, 6).map(v => Math.round(v * 2e4)).join(); let i = mk.get(k); if (i === undefined) { i = V.length / 10; mk.set(k, i); const n = V3.n([p[3], p[4], p[5]]), a = V3.n(V3.cr(n, Math.abs(n[1]) < .9 ? [0, 1, 0] : [1, 0, 0])), b = V3.cr(n, a), h = 1e-3, o = f(p[0], p[1], p[2]), d = w => V3.sub(f(p[0] + w[0] * h, p[1] + w[1] * h, p[2] + w[2] * h), o), c = V3.n(V3.cr(d(a), d(b))); V.push(...o, ...c, ...p.slice(6)); } X.push(i); }
    return { v: V, x: X };
  };
  /* mallas de la pieza: [malla, tono] · tono 0 color, 1 color oscuro, 2 dorado */
  Traba.mallas = T => { const y = T.fam === 'aspas' ? T.top(0) : 0, L = [[() => Traba.tuerce(Traba.malla(T.P), T.df, T.k ? -9 : 0, T.k ? .045 : .09), 0]]; if (T.GO.length) L.push([() => Traba.tuerce(Traba.malla(T.GO), T.df, 0), 3]); if (T.tap) L.push([() => Traba.malla(T.tap), 1]);
    const bola = (r, y, c = r) => [...Array(13)].map((_, i) => { const a = Math.PI / 2 * (1 - i / 12); return [Math.cos(a) * r, y + Math.sin(a) * c]; });
    if (T.fam === 'aspas') { const o = bola(T.r0 * 1.12 * T.df(y)[1], y + .02); for (let i = 0; i <= 16; i++) { const h = y - .02 - (y + T.pf - .04) * i / 16; o.push([T.r0 * T.df(h)[1], h]); } o.push([0, o[o.length - 1][1], 1]); L.push([() => derecha3(Malla.torno(o, 72)), 2]); }
    if (T.fam === 'anillos') { const h = .1 + T.h[0]; L.push([() => derecha3(Malla.torno([...bola(.115, h - .02), [0, h - .02, 1]], 48)), 2]); }
    if (T.fam === 'panal') { const r = T.R - .10; L.push([() => derecha3(Malla.torno([[0, .13, 1], [r - .03, .13, 1], [r - .008, .12], [r, .10], [r, .006, 1], [0, .006, 1]], 96)), 2]); }
    return L; };
  Traba.mesa = T => { if (!T.fam) return mesa(T); const F = -T.pf - .02, c = T.RC, r = T.RD; return [[0, F, 1], [c, F, 1], [c, -.03], [c + .009, -.009], [c + .03, 0, 1], [r - .08, 0, 1], [r - .025, -.025], [r, -.08], [r, -T.HD + .02], [r - .04, -T.HD]]; };
  if (typeof TRABAS !== 'undefined') for (const id in N) TRABAS[id] = { D: [18.2, 14.8], el: [.36, .60], cy: [.60, .10] };
})();
