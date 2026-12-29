/* virales.js: animaciones del apartado Prueba con la fórmula de los vídeos que más se ven: un solo protagonista, una prueba muy simple y un número que sube
   hasta que por fin sale. Piezas complejas que se entrelazan, cápsulas que bajan por tubos, sábanas, y dos bucles que no se acaban */
'use strict';

/* ===== Piezas que se entrelazan. Cada una es un puñado de celdas (la pieza, las unas; la mesa, las otras) que casan sin tocarse.
   Celda: dos carriles A y B de puntos [x, z, alto, bajo]; sp: en cuántos trozos convexos se parte para los choques ===== */
const Traba = {
  HU: .016,
  /* sim: cada cuántos grados vuelve a casar · e: grados que le faltan en cada intento · yi: altura del centro al empezar a entrar · yf: ya dentro */
  F: {
    capsulas: { sim: 180, e: [38, 24, 12, 5, 0], R: .98, H: 1.62, p: .245, n: 7, yc: .42, O: 1.62, H0: 7.3, hb: 1.62 },
    arcos: { sim: 60, e: [14, 10, 6, 3, 0], R: 1.50, nr: 5, r0: .20, ns: 12, H0: 5.4 },
    puas: { sim: 90, e: [20, 13, 7, 3, 0], R: 1.42, p: .258, H0: 4.8 },
    turbina: { sim: 40, e: [9, 6.4, 4, 2, 0], R: 1.50, r0: .30, n: 9, h: .60, H0: 4.8 }
  },
  crea(id) {
    const T = { id, ...Traba.F[id] }, g = Traba.HU, P = [], M = [];
    if (id === 'capsulas') {
      const lam = (x, w, sg) => { const r = Math.sqrt(Math.max(.02, T.R * T.R - x * x)), l = T.H - T.R, A = [], B = []; for (let i = 0; i <= 26; i++) { const a = Math.PI * (i / 26), z = -Math.cos(a) * r, y = l + Math.sin(a) * r; A.push([x - w, z, y, -y]); B.push([x + w, z, y, -y]); } return { A, B, sp: 1 }; };
      const w = T.p / 4 - g; for (let k = -3; k <= 3; k++) P.push(lam(k * T.p, w)); for (let k = -3; k < 3; k++) M.push(lam((k + .5) * T.p, w)); for (const s of [-1, 1]) M.push(lam(s * 3.5 * T.p, w)); T.yi = T.yc + 2 * T.H; T.yf = T.yi - T.O; T.nu = T.H - T.O + .03;   // nu: por encima de aquí, macizo
    } else if (id === 'arcos') {
      const dr = (T.R - T.r0) / T.nr, da = Math.PI * 2 / T.ns; T.pr = [...Array(T.nr)].map((_, i) => 1.22 - i * .17); T.h = .17; T.dr = dr;
      for (let i = 0; i < T.nr; i++) for (let j = 0; j < T.ns; j++) { const pz = (i + j) % 2 === 0, r0 = T.r0 + i * dr + g, r1 = r0 + dr - 2 * g, A = [], B = [], y1 = pz ? 0 : -.006, y0 = pz ? -T.pr[i] + .02 : -T.pr[i]; for (let k = 0; k <= 8; k++) { const f = u => (j + .5) * da + (u - .5) * da, q = r => { const m = g / r, a = f(k / 8), b = f(0) + m, c = f(1) - m; return [Math.min(c, Math.max(b, a)), r]; }, [a, ra] = q(r0), [b, rb] = q(r1); A.push([Math.cos(a) * ra, Math.sin(a) * ra, y1, y0]); B.push([Math.cos(b) * rb, Math.sin(b) * rb, y1, y0]); } (pz ? P : M).push({ A, B, sp: 2 }); }
      T.hb = T.pr[0]; T.yi = T.pr[0]; T.yf = 0;
    } else if (id === 'puas') {
      const m = Math.ceil(T.R / T.p), h = T.p / 2 - g, S = (x, z, R) => Math.sqrt(Math.max(0, R * R - x * x - z * z));
      for (let i = -m; i <= m; i++) for (let j = -m; j <= m; j++) { const x = i * T.p, z = j * T.p, pz = (i + j) % 2 === 0; if (Math.hypot(x, z) + T.p * (pz ? .50 : .42) > T.R) continue; const c = (a, b) => { const X = x + a * h, Z = z + b * h, y = S(X, Z, T.R); return pz ? [X, Z, Math.max(.05, y), -Math.max(.12, y)] : [X, Z, -.004, -Math.max(.12, y) - .02]; }; (pz ? P : M).push({ A: [c(-1, -1), c(-1, 1)], B: [c(1, -1), c(1, 1)], sp: 1 }); }
      T.hb = T.R; T.yi = T.R; T.yf = 0;
    } else {
      const da = Math.PI * 2 / T.n / 2, tw = 1.15, hoja = (j, pz) => { const A = [], B = []; for (let k = 0; k <= 16; k++) { const u = k / 16, r = T.r0 + .03 + (T.R - T.r0 - .03 - g) * u, a = (j + .5) * da + tw * Math.pow(u, .85), w = da / 2 - g / r * 1.25, y1 = pz ? T.h : -.004 , y0 = pz ? -T.h : -2 * T.h; A.push([Math.cos(a - w) * r, Math.sin(a - w) * r, y1, y0]); B.push([Math.cos(a + w) * r, Math.sin(a + w) * r, y1, y0]); } return { A, B, sp: 16 }; };
      for (let j = 0; j < T.n * 2; j++) (j % 2 ? M : P).push(hoja(j, j % 2 === 0)); T.hb = T.h; T.yi = T.h; T.yf = -T.h;
    }
    T.P = P; T.M = M; return T;
  },
  /* malla de unas celdas: paredes, y arriba y abajo con el canto suave (b) */
  malla(L, b = .014) {
    const v = [], x = [], sum = (a, c, k) => [a[0] + c[0] * k, a[1] + c[1] * k], uni = (a, c) => { const d = [c[0] - a[0], c[1] - a[1]], l = Math.hypot(...d) || 1; return [d[0] / l, d[1] / l]; };
    const tira = (F, n) => { const o = v.length / 10, m = F.length / (n + 1); for (const q of F) v.push(...q[0], ...V3.n(q[1]), 0, 0, 0, 0); Malla.tira(x, n, m - 1, o); };
    for (const { A, B, ce, arc } of L) {
      const n = A.length - 1, tg = (Q, i) => { const a = Q[ce ? (i + n - 1) % n : Math.max(0, i - 1)], c = Q[ce ? i % n + 1 : Math.min(n, i + 1)], d = [c[0] - a[0], c[1] - a[1]], l = Math.hypot(...d) || 1; return { d: [d[0] / l, d[1] / l], hy: [(c[2] - a[2]) / l, (c[3] - a[3]) / l] }; };
      /* por cada lado, su normal hacia fuera; los extremos se meten también para que el canto cierre */
      const fila = (Q, O, i) => { const t = tg(Q, i), w = uni(O[i], Q[i]), k = t.d[0] * w[0] + t.d[1] * w[1], N = arc && i > arc ? uni([0, 0], Q[i]) : uni([0, 0], [w[0] - t.d[0] * k, w[1] - t.d[1] * k]), e = ce || arc && i === n ? 0 : i === 0 ? 1 : i === n ? -1 : 0, p = [Q[i][0], Q[i][1]], dt = sum([0, 0], t.d, e * b), q = b; return { p, N, t, in1: [p[0] - N[0] * q + dt[0], p[1] - N[1] * q + dt[1]], yt: Q[i][2], yb: Q[i][3], e }; };
      const FA = A.map((_, i) => fila(A, B, i)), FB = B.map((_, i) => fila(B, A, i)), pared = F => { const o = [], N = f => [f.N[0], 0, f.N[1]], P = (f, y, k) => { const c = f.in1, p = f.p; return [p[0] + (c[0] - p[0]) * k, y, p[1] + (c[1] - p[1]) * k]; }; const alt = f => Math.min(b, (f.yt - f.yb) * .3); for (const f of F) o.push([P(f, f.yt, 1), [f.N[0] * .45, .9, f.N[1] * .45]]); for (const f of F) o.push([P(f, f.yt - alt(f) * .35, .35), [f.N[0], .7, f.N[1]]]); for (const f of F) o.push([P(f, f.yt - alt(f), 0), N(f)]); for (const f of F) o.push([P(f, f.yb + alt(f), 0), N(f)]); for (const f of F) o.push([P(f, f.yb + alt(f) * .35, .35), [f.N[0], -.7, f.N[1]]]); for (const f of F) o.push([P(f, f.yb, 1), [f.N[0] * .45, -.9, f.N[1] * .45]]); tira(o, n); };
      pared(FA); pared(FB);
      for (const [c, s] of [[0, 1], [1, -1]]) { const o = []; for (const F of [FA, FB]) for (let i = 0; i <= n; i++) { const f = F[i], g = FA[i].t, h = FB[i].t, hy = (g.hy[c] + h.hy[c]) / 2, lw = c ? FB[i].yb - FA[i].yb : FB[i].yt - FA[i].yt, W = uni(FA[i].p, FB[i].p), an = Math.hypot(FB[i].p[0] - FA[i].p[0], FB[i].p[1] - FA[i].p[1]) || 1; o.push([[f.in1[0], c ? f.yb : f.yt, f.in1[1]], [s * (-g.d[0] * hy - W[0] * lw / an), s, s * (-g.d[1] * hy - W[1] * lw / an)]]); } tira(o, n); }
      for (const i of ce ? [] : arc ? [0] : [0, n]) { const a = FA[i], c = FB[i], e = i ? 1 : -1, d = [a.t.d[0] * e, 0, a.t.d[1] * e]; if (a.yt - a.yb < .02) continue; tira([[[a.p[0], a.yt - b, a.p[1]], d], [[c.p[0], c.yt - b, c.p[1]], d], [[a.p[0], a.yb + b, a.p[1]], d], [[c.p[0], c.yb + b, c.p[1]], d]], 1); tira([[[a.in1[0], a.yt, a.in1[1]], [d[0], 1, d[2]]], [[c.in1[0], c.yt, c.in1[1]], [d[0], 1, d[2]]], [[a.p[0], a.yt - b, a.p[1]], d], [[c.p[0], c.yt - b, c.p[1]], d]], 1); }
    } return derecha3({ v, x });
  },
  /* lo macizo de la pieza (perfiles de torno, de arriba abajo) y su adorno dorado */
  alma(T) {
    const { R } = T; if (T.id === 'capsulas') { const r = R * .73, y1 = T.H - .16, o = []; for (let i = 0; i <= 14; i++) { const a = PI / 2 * (1 - i / 14); o.push([Math.cos(a) * r, y1 - r + Math.sin(a) * r]); } return [[...o, [r, T.nu + .02, 1], [0, T.nu + .02, 1]]]; }
    if (T.id === 'arcos') return [[[0, T.h, 1], [R - .03, T.h, 1], [R - .009, T.h - .009], [R, T.h - .03], [R, .02], [R - .02, 0, 1], [0, 0, 1]], [[0, T.h + .42, 1], [.36, T.h + .42, 1], [.405, T.h + .40], [.42, T.h + .36], [.42, T.h, 1]], [[T.r0 - .03, 0], [T.r0 - .03, -T.pr[0] + .06], [T.r0 - .08, -T.pr[0] + .02, 1], [0, -T.pr[0] + .02, 1]]];
    if (T.id === 'puas') { const r = R * .93, o = []; for (let i = 0; i <= 20; i++) { const a = PI / 2 * (1 - i / 20); o.push([Math.cos(a) * r, Math.max(.02, Math.sin(a) * r)]); } o[20][2] = 1; return [[...o, [0, .02, 1]]]; }
    const h = T.h + .10, r = T.r0; return [[[0, h, 1], [r - .05, h, 1], [r - .015, h - .015], [r, h - .05], [r, -T.h + .04], [r - .04, -T.h, 1], [0, -T.h, 1]]];
  },
  /* la mesa: tapa con su hueco redondo, y el fondo */
  mesa(T) { const F = T.id === 'arcos' ? -T.pr[0] - .01 : T.id === 'puas' ? -T.R - .03 : -2 * T.h - .02, c = T.RC, r = T.RD; return T.id === 'capsulas' ? [[0, 0, 1], [r - .08, 0, 1], [r - .025, -.025], [r, -.08], [r, -T.HD + .02], [r - .04, -T.HD]] : [[0, F, 1], [c, F, 1], [c, -.03], [c + .009, -.009], [c + .03, 0, 1], [r - .08, 0, 1], [r - .025, -.025], [r, -.08], [r, -T.HD + .02], [r - .04, -T.HD]]; }
};

/* Encaje exacto: cinco piezas iguales caen sobre una mesa que gira y sólo la última llega casada. El número es lo que coincide la pieza con su hueco */
const TRABAS = { bola: { D: [17.6, 14.6], el: [.30, .52], cy: [.55, -.25] }, capsulas: { D: [21.5, 18.4], el: [.20, .30], cy: [1.95, 1.05], ap: .010 }, arcos: { D: [17.4, 14.2], el: [.34, .62], cy: [.45, -.20] }, puas: { D: [17.0, 14.2], el: [.30, .52], cy: [.55, -.05] }, turbina: { D: [17.4, 14.0], el: [.34, .74], cy: [.45, -.25] } };
SCENES.laminas = class extends Ablanda {
  elige() { return TRABAS[this.O.pz3] ? this.O.pz3 : this.R.pick(Object.keys(TRABAS)); }
  init() { const { R } = this; this.pz3 = this.elige(); this.v = this.o('v', () => 1); const P = this.P = R.pick(LAMINAS), a = hex(P[0]), b = hex(P[1]), lum = a[0] * .3 + a[1] * .59 + a[2] * .11; this.gi = R.pick([1, -1]); this.luces({ bg0: a, bg1: b, cielo: mixL([.68, .70, .76], a, .3), tierra: mixL(b, [.45, .44, .46], .4), kc: [2.7, 2.6, 2.45], osc: lum < .5, bloom: .12 }); this.sitio3(this.gi * 0.35); this.endT = 11.8 / this.v; this.fadeT = .001; this.pide((this.pz3 === 'bola' ? 'lam_' : 'enc_') + this.pz3 + '_' + R.i(1, 3)); }
  monta3([T]) { if (T.id !== 'bola' && !T.P) { const e = T.e; Object.assign(T, Traba.crea(T.id), { e }); } if (!T.G) T.G = this.golpes(T, f => T.ev[f][0], 1.5, .11); }
  /* grados que le faltan al hueco para coincidir con la pieza */
  falta(T, u) { const a = this.ev(T, u, 3) % T.sim, e = (a + T.sim) % T.sim; return Math.min(e, T.sim - e); }
  update(dt) {
    const [T] = this.TT; if (!T) return; const u = this.t * this.v, mad = this.P[5] === 'madera'; this.toca('l', T.G, u, this.v, (q, x, en) => { const v = clamp(.20 + q * .06, .2, .85) * (T.fam ? .78 : 1), k = q > 3; this.so('tecla', k ? v : v * .7, 0, (k ? .70 : .86) * (this.P[5] === 'metal' ? 1.1 : mad ? .92 : 1) * this.R.r(.96, 1.05), 0, en); });
    if (u > T.ti[4] - .02) { const vy = Math.abs(this.ev(T, u, 2)); if (vy > .06) this.cama('desliza', .9 * Math.pow(Math.min(1, vy / 3.2), .6), 2, 0, 1); }
    if (u > T.ti[4] && !this.enc && this.ev(T, u, 1) < (T.id === 'bola' ? 0 : T.yf) + .03) { this.enc = 1; this.so('encaja', 1, 0, mad ? .95 : 1.1); }
  }
  render(g) {
    const t3 = Tres.de(g), t = this.td(g), [T] = this.TT, P = this.P; this.cam(g); if (!T) return; const u0 = t * this.v, k3 = clamp((u0 - T.ti[4] - .4) / 2.2), k = k3 * k3 * (3 - 2 * k3), Z = TRABAS[T.id], D = lerp(...Z.D, k), el = lerp(...Z.el, k), cy = lerp(...Z.cy, k), cil = cil3(t3), OR = hex(METAL3.oro), met = { mat: 'plastico', r: .16, me: 1 }, lac = { mat: 'plastico', r: .20 }, me = hex(P[2]), MB = P[3] === 'liso' ? lac : { mat: P[3], r: .24, C2: mul(me, P[3] === 'madera' ? .5 : .6), C3: hex(P[4][1]), rel: .4 }, bo = T.id === 'bola', cl = P[5] === 'metal' ? { mat: 'plastico', r: .20 } : P[5] === 'madera' && P[3] === 'madera' ? { mat: 'plastico', r: .15, me: 1 } : { mat: 'madera', r: .26, rel: .35 }, c2 = hex(P[6]), M2 = { ...cl, ...(cl.mat === 'madera' ? { C2: mul(c2, .5) } : {}) };
    /* piezas, cada una con sus mallas; mesa: tapa con el hueco, y lo que asoma dentro */
    const ab = T.fam && Traba.mallas(T), mp = bo ? [t3.malla('lamP', () => Lam3.bola(T))] : ab ? ab.map(([f], i) => t3.malla('encP' + T.id + i, f)) : [t3.malla('encP' + T.id, () => Traba.malla(T.P)), ...Traba.alma(T).map((p, i) => t3.malla('encA' + T.id + i, () => derecha3(Malla.torno(p, 96))))];
    const mm = bo ? [t3.malla('lamH', () => { const C = [...Array(120)].map((_, i) => { const a = i / 120 * TAU, c = Math.cos(a), s = Math.sin(a), r = T.R + .035; return [c * r, s * r, c, s]; }); return Lam3.hueco(C, T.RD, 1.3); }), t3.malla('lamL', () => Malla.torno([[T.RD - .04, 0], [T.RD - .012, -.012], [T.RD, -.04], [T.RD, -1.5], [T.RD - .1, -1.6]], 96))] : [t3.malla('encM' + T.id, () => derecha3(Malla.torno(Traba.mesa(T), 120)))];
    const mr = bo ? t3.malla('lamR', () => Lam3.rejilla(T)) : t3.malla('encR' + T.id, () => T.k ? Traba.tuerce(Traba.malla(T.M), T.df) : Traba.malla(T.M));
    Revelado.foto(t3, g, (t3, d) => {
      this.si.y0 = T.YS; const u = Math.max(0, (t - d) * this.v), a = this.gi * (.30 + .10 * u / 13); t3.empieza({ ...this.F0, ojo: [Math.sin(a) * Math.cos(el) * D, cy + Math.sin(el) * D, Math.cos(a) * Math.cos(el) * D], centro: [0, cy, 0], campo: 27, R: 4.6, C: [0, .3, 0], luz: [-this.gi * .75, 1.25, .6], ao: .95, blando: 1.3, banda: .5 });
      this.lugar3(t3, u / this.v);
      const f = clamp(u * T.fps, 0, T.nf - 1.001), i = Math.floor(f), al = f - i, A = T.D[i], B = T.D[i + 1], pos = n => { const j = n * 7, q = [0, 1, 2, 3].map(e => lerp(A[j + 3 + e], B[j + 3 + e], al)), l = 1 / Math.hypot(...q); return { x: lerp(A[j], B[j], al) / T.KP, y: lerp(A[j + 1], B[j + 1], al) / T.KP, z: lerp(A[j + 2], B[j + 2], al) / T.KP, q: q.map(v => v * l) }; }, b = pos(0);
      for (const m of mm) t3.pon(m, [{ ...b, c: me, o: [3, 1, 2] }], MB); t3.pon(mr, [{ ...b, y: b.y + (T.id === 'capsulas' ? T.yc : 0), c: bo ? me : c2, o: [7, 4, 1] }], bo ? MB : M2); if (bo) t3.pon(cil, [{ y: -1.34, s: [T.RD - .1, .04, T.RD - .1], c: mul(me, .35) }], lac);
      if (T.id === 'capsulas') t3.pon(t3.malla('encB', () => derecha3(Malla.torno([...Traba.alma(T)[0]].slice(0, -2).map(([x, y]) => [x, -y]).reverse(), 96))), [{ ...b, y: T.yc, c: mul(c2, .55) }], { ...M2, ...(M2.C2 ? { C2: mul(M2.C2, .55) } : {}) });
      t3.pon(t3.malla('toroL', () => toro3(T.RD, .035)), [{ y: -.30, c: OR }, { y: -1.38, c: OR }], met);
      for (let n = 0; n < 5; n++) { if (u < T.TT[n]) break; const p = pos(n + 1); if (p.y > 20) continue; const c = hex(P[4][n]), M = P[5], q = { ...p, c, o: [n * 3.7, n * 1.3, n * 2.1] }, mt = M === 'madera' ? { mat: 'madera', r: .28, C2: mul(c, .5), rel: .4 } : { mat: 'plastico', r: M === 'metal' ? .15 : .10, me: M === 'metal' ? 1 : 0 }; mp.forEach((m, i) => ab ? t3.pon(m, [{ ...q, c: ab[i][1] === 2 ? OR : ab[i][1] === 3 ? c.map(v => v * .35 + .62) : ab[i][1] ? mul(c, .55) : c }], ab[i][1] === 2 ? met : ab[i][1] === 3 ? { mat: 'plastico', r: .16 } : mt) : t3.pon(m, [{ ...q, c: i && T.id !== 'arcos' ? mul(c, T.id === 'turbina' ? 1 : .5) : c }], mt)); }
    }, { foco: D - .8, ap: .014, mx: .008, velo: [.79, .87] });
    /* se queda con el tanto por ciento del golpe un momento, y luego vuelve a contar */
    let n = 0; while (n < 4 && u0 > T.ti[n] + 1.05) n++; const cae = u0 >= T.ti[n], e = T.fam && cae && n === 4 ? 0 : this.falta(T, cae ? T.ti[n] : u0), pc = Math.round(100 - e / (T.sim / 2) * 100), m = Math.max(.06, pc / 100), ok = n === 4 && u0 > T.ti[4] - .4; this.barra(g, pc + '%', 1 + (cae ? .14 * Math.exp(-(u0 - T.ti[n]) * 8) : 0), m, ok ? [.18, .80, .44] : cae ? [.94, .25, .27] : [1, .72, .20], 0);
  }
};

/* ===== De 1 cara a seda: la misma sábana cae sobre el mismo objeto, cada vez con más caras ===== */
/* [fondo arriba, fondo abajo, sábana, forro, objeto, ¿metal?] */
const SABANAS = [['#f6d9cf', '#e2a994', '#e4572e', '#ffd9a8', '#f1ede4', 0], ['#cfe3f2', '#93b9d8', '#2456c4', '#9fd0ff', '#f0b545', 1], ['#e6dcf7', '#b9a3e6', '#7a45e0', '#ffc2ee', '#dfe3ea', 1], ['#20263f', '#10142a', '#f2b632', '#fff0c2', '#6f7bff', 0], ['#d8efe0', '#96cba9', '#12876a', '#c6f5d5', '#ff9f6b', 0], ['#ffd2de', '#f39ab2', '#d81e5b', '#ffd6e2', '#ffffff', 0], ['#3c1f33', '#1d0d1a', '#ff5d8f', '#ffd0b5', '#f0b545', 1], ['#ffe6a6', '#f3bf55', '#1f3b73', '#ffcf6b', '#e8413c', 0], ['#dfe4ea', '#a9b4c2', '#1b1f2a', '#ff6b4a', '#dfe3ea', 1], ['#123a40', '#08201f', '#eef4ee', '#7fe0cc', '#ff8a4c', 0]];
const CAIDAS = [[1, 2.1], [4, 2.3], [16, 2.4], [64, 2.9], [128, 3.4]];
const Sabana = {
  lee(h, u, p) {
    const { N, nf, n } = h, m = n + 1, get = () => { let v = u[p++]; if (v === 254) { v = u[p] | u[p + 1] << 8; p += 2; } return v & 1 ? -((v + 1) >> 1) : v >> 1; }, D = h.D = Array.from({ length: nf }, () => new Int16Array(N * 3)), r = new Int32Array(N); h.nk = 3;
    for (let k = 0; k < 3; k++) for (let f = 0; f < nf; f++) { const a = D[f], b = D[f - 1], c = D[f - 2]; for (let i = 0, j = k; i < N; i++, j += 3) { const q = r[i] = get() + (i % m ? r[i - 1] : i ? r[i - m] : 0); a[j] = f ? f > 1 ? q + 2 * b[j] - c[j] : q + b[j] : q; } } return h;
  },
  /* la tela en el instante t: cara de arriba con su canto y, aparte, el forro. Pocas caras: cada una plana; muchas: seda */
  malla(T, t, liso) {
    const { n, N, D, KP } = T, m = n + 1, F = n * n, G = 4 * n, W = T.W || (T.W = (() => { const x = new Uint32Array(F * 6 + G * 6), y = new Uint32Array(F * 6), q = (i, j) => liso ? j * m + i : 0, V = liso ? N : F * 4; let e = 0; for (let j = 0; j < n; j++) for (let i = 0; i < n; i++, e += 6) { const b = (j * n + i) * 4, [A, B, C, E] = liso ? [q(i, j), q(i + 1, j), q(i, j + 1), q(i + 1, j + 1)] : [b, b + 1, b + 2, b + 3]; x.set([A, C, B, B, C, E], e); y.set([A, B, C, B, E, C], e); } for (let i = 0; i < G; i++, e += 6) { const b = V + i * 4; x.set([b, b + 1, b + 2, b + 1, b + 3, b + 2], e); }
      const o = []; for (let i = 0; i < n; i++) o.push([i, i + 1]); for (let i = 0; i < n; i++) o.push([i * m + n, (i + 1) * m + n]); for (let i = n; i > 0; i--) o.push([n * m + i, n * m + i - 1]); for (let i = n; i > 0; i--) o.push([i * m, (i - 1) * m]); return { x, y, o, V, a: new Float32Array((V + G * 4) * 10), b: new Float32Array(V * 10), p: new Float32Array(N * 3), g: new Float32Array(N * 3) }; })()), { p, g, a, b, o, V } = W;
    const f = clamp(t * T.fps, 0, T.nf - 1.001), i0 = f | 0, al = f - i0, A = D[i0], B = D[i0 + 1], kp = 1 / KP, h = Math.min(T.TH * .55, 5.1 / n * .14); for (let i = 0; i < N * 3; i++) p[i] = (A[i] + (B[i] - A[i]) * al) * kp;
    const L = (i, j) => (j * m + i) * 3; for (let j = 0; j < m; j++) for (let i = 0; i < m; i++) { const u = L(Math.min(n, i + 1), j), v = L(Math.max(0, i - 1), j), w = L(i, Math.min(n, j + 1)), z = L(i, Math.max(0, j - 1)), ax = p[u] - p[v], ay = p[u + 1] - p[v + 1], az = p[u + 2] - p[v + 2], bx = p[w] - p[z], by = p[w + 1] - p[z + 1], bz = p[w + 2] - p[z + 2], x = by * az - bz * ay, y = bz * ax - bx * az, k = bx * ay - by * ax, l = 1 / (Math.hypot(x, y, k) || 1), q = L(i, j); g[q] = x * l; g[q + 1] = y * l; g[q + 2] = k * l; }
    const pon = (w, q, r, s, x, y, z) => { w[q] = p[r] + g[r] * s; w[q + 1] = p[r + 1] + g[r + 1] * s; w[q + 2] = p[r + 2] + g[r + 2] * s; w[q + 3] = x; w[q + 4] = y; w[q + 5] = z; };
    if (liso) for (let i = 0; i < N; i++) { const r = i * 3; pon(a, i * 10, r, h, g[r], g[r + 1], g[r + 2]); pon(b, i * 10, r, -h, -g[r], -g[r + 1], -g[r + 2]); }
    else for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const c = [L(i, j), L(i + 1, j), L(i, j + 1), L(i + 1, j + 1)], ax = p[c[3]] - p[c[0]], ay = p[c[3] + 1] - p[c[0] + 1], az = p[c[3] + 2] - p[c[0] + 2], bx = p[c[2]] - p[c[1]], by = p[c[2] + 1] - p[c[1] + 1], bz = p[c[2] + 2] - p[c[1] + 2], x = by * az - bz * ay, y = bz * ax - bx * az, z = bx * ay - by * ax, l = 1 / (Math.hypot(x, y, z) || 1), e = (j * n + i) * 40; for (let k = 0; k < 4; k++) { pon(a, e + k * 10, c[k], h, x * l, y * l, z * l); pon(b, e + k * 10, c[k], -h, -x * l, -y * l, -z * l); } }
    for (let i = 0; i < o.length; i++) { const r = o[i][0] * 3, s = o[i][1] * 3, dx = p[s] - p[r], dy = p[s + 1] - p[r + 1], dz = p[s + 2] - p[r + 2], x = dy * g[r + 2] - dz * g[r + 1], y = dz * g[r] - dx * g[r + 2], z = dx * g[r + 1] - dy * g[r], l = 1 / (Math.hypot(x, y, z) || 1), e = (V + i * 4) * 10; pon(a, e, r, h, x * l, y * l, z * l); pon(a, e + 10, s, h, x * l, y * l, z * l); pon(a, e + 20, r, -h, x * l, y * l, z * l); pon(a, e + 30, s, -h, x * l, y * l, z * l); }
    return W;
  }
};
SCENES.sabana = class extends Estudio {
  init() {
    const { R } = this; this.qo = this.o('qs', () => R.pick(['bola', 'cubo', 'dona'])); this.v = this.o('v', () => 1); const P = this.P = R.pick(SABANAS), a = hex(P[0]), b = hex(P[1]), lum = a[0] * .3 + a[1] * .59 + a[2] * .11; this.gi = R.pick([1, -1]);
    this.luces({ bg0: a, bg1: b, cielo: mixL([.68, .70, .76], a, .3), tierra: mixL(b, [.45, .44, .46], .4), kc: [2.8, 2.7, 2.55], osc: lum < .5, bloom: .12 }); this.sitio3(this.gi * .4); let t = 0; this.TR = CAIDAS.map(([n, d]) => { const x = { n, a: t, d: d / this.v }; t += x.d; return x; }); this.endT = t; this.fadeT = .001; this.pide(...CAIDAS.map(([n]) => 'tela_' + this.qo + '_' + n * n));
  }
  monta3(L) { for (const T of L) if (!T.G) T.G = this.golpes(T, f => T.n < 16 ? T.ev[f][0] : f && T.ev[f][3] && !T.ev[f - 1][3] ? 4 : 0, 1.2, .16); }
  tramo(t) { let i = 0; while (i < this.TR.length - 1 && t >= this.TR[i + 1].a) i++; return i; }
  /* una almohada de verdad cayendo, a su velocidad: empieza un cuarto de segundo antes (el aire) y se posa justo al tocar */
  update(dt) {
    if (!this.listo) return; const i = this.tramo(this.t), S = this.TR[i], T = this.TT[i], n = T.n, A = .27, H = T.H || (T.H = T.G.slice(0, 1).map(([t, q, x]) => [t - A * this.v, q, x]));
    this.toca(i, H, (this.t - S.a) * this.v, this.v, (q, x, en) => this.so(n < 2 ? 'manto' : 'velo', n < 2 ? .75 : n < 16 ? .9 : 1, 0, 1, 0, en + A));
  }
  render(g) {
    const t3 = Tres.de(g), t = this.td(g); this.cam(g); if (!this.listo) return; const i = this.tramo(t), S = this.TR[i], T = this.TT[i], P = this.P, liso = T.n > 100, k0 = clamp((t - S.a) * this.v / 2.6 - .25), D = 22.5 - (liso ? 5 * k0 * k0 * (3 - 2 * k0) : 0), el = .32, cy = 1.45, ob = { mat: 'plastico', r: P[5] ? .15 : .2, me: P[5] }, co = hex(P[4]), tela = { mat: 'plastico', r: liso ? .34 : .42 };
    Revelado.foto(t3, g, (t3, d) => {
      const tt = Math.max(S.a, t - d), a = this.gi * (.40 + .10 * (t / this.endT - .5)), u = (tt - S.a) * this.v; t3.empieza({ ...this.F0, ojo: [Math.sin(a) * Math.cos(el) * D, cy + Math.sin(el) * D, Math.cos(a) * Math.cos(el) * D], centro: [0, cy, 0], campo: 27, R: 5, C: [0, 1.2, 0], luz: [-this.gi * .85, 1.05, .6], ao: .95, blando: 1.3, banda: .5 }); this.lugar3(t3, tt);
      if (this.qo === 'bola') t3.pon(t3.malla('bolaG', () => Malla.esfera(64, 40)), [{ y: 1.25, s: 1.25, c: co }], ob); else if (this.qo === 'dona') t3.pon(t3.malla('donaS', () => toro3(1.12, .62)), [{ y: .62, c: co }], ob); else t3.pon(mallas(t3)[0], [{ y: 1.02, s: 1.02, q: [0, -Math.sin(.35), 0, Math.cos(.35)], c: co }], { ...ob, B: .16 });
      const W = Sabana.malla(T, u, liso); t3.pon(t3.viva('sabA', W.a, W.x), [{ c: hex(P[2]) }], tela); t3.pon(t3.viva('sabB', W.b, W.y), [{ c: hex(P[3]) }], tela);
    }, { foco: D - 1, ap: .016, mx: .009 });
    const n = T.n * T.n, z = 1 + .10 * Math.exp(-(t - S.a) * 9); this.cartel(g, String(n).replace(/(?=\d{3}$)/, n > 999 ? ',' : '') + (n > 1 ? ' FACES' : ' FACE'), 78 * z);
  }
};

/* ===== Por el tubo y por la ranura: la misma pieza lo intenta cinco veces, cada vez más blanda ===== */
const Cauce = {
  /* un tubo de radio r a lo largo de la línea C */
  tubo(C, r, a = 40) { const v = [], x = [], n = C.length, nr = u => { const l = Math.hypot(...u) || 1; return u.map(q => q / l); }, cr = (u, w) => [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]]; let U = null; for (let i = 0; i < n; i++) { const A = C[Math.max(0, i - 1)], B = C[Math.min(n - 1, i + 1)], T = nr(B.map((q, k) => q - A[k])); if (!U) U = nr(cr(T, Math.abs(T[0]) < .8 ? [1, 0, 0] : [0, 0, 1])); const d = U[0] * T[0] + U[1] * T[1] + U[2] * T[2]; U = nr(U.map((q, k) => q - d * T[k])); const W = cr(T, U); for (let j = 0; j <= a; j++) { const c = Math.cos(j / a * TAU), s = Math.sin(j / a * TAU), N = [0, 1, 2].map(k => U[k] * c + W[k] * s); v.push(...C[i].map((q, k) => q + N[k] * r), ...N, 0, 0, 0, 0); } } Malla.tira(x, a, n - 1); return derecha3({ v, x }); },
  /* pedestal redondo con un agujero que no está en el centro */
  pedestal(H, r, R, y, f) { const v = [], x = [], n = 96, F = [], b = .035, P = [...Array(n + 1)].map((_, i) => { const a = i / n * TAU, c = Math.cos(a), s = Math.sin(a), k = H.x * c + H.z * s, t = -k + Math.sqrt(k * k + R * R - H.x * H.x - H.z * H.z), X = H.x + c * t, Z = H.z + s * t; return [c, s, X / R, Z / R]; }), an = g => { F.push(1); for (const p of P) v.push(...g(p), 0, 0, 0, 0); };
    const de = (q, h, m, k) => an(([c, s]) => [H.x + c * q, h, H.z + s * q, c * m, k, s * m]), fu = (q, h, m, k) => an(([, , X, Z]) => [X * q, h, Z * q, X * m, k, Z * m]);
    de(r, y - f, -1, 0); de(r, y - b, -1, 0); de(r + b * .3, y - b * .3, -.7, .7); de(r + b, y, 0, 1); fu(R - b, y, 0, 1); fu(R - b * .3, y - b * .3, .7, .7); fu(R, y - b, 1, 0); fu(R, 0, 1, 0); Malla.tira(x, n, F.length - 1); return derecha3({ v, x }); },
  /* canal: centro y medio ancho a la altura y */
  canal(A, y) { const u = (A.y1 - y) / (A.y1 - A.y0), e = Math.min(1, u * 5, (1 - u) * 5), s = u <= 0 || u >= 1 ? 0 : e * e * (3 - 2 * e), b = u < .12 ? (.12 - u) / .12 : u > .9 ? (u - .9) / .1 * .5 : 0; return [A.A * s * Math.sin(u * TAU * A.k), A.w + b * b * .55]; },
  borde(A, s, n = 120) { return [...Array(n + 1)].map((_, i) => { const y = A.y0 + (A.y1 - A.y0) * i / n, [c, w] = Cauce.canal(A, y); return [c + s * w, y]; }); },
  /* medio bloque: cara de delante, pared del canal, costado, tapa y fondo */
  bloque(A, s) { const v = [], x = [], B = Cauce.borde(A, s), n = B.length - 1, X = s * A.X, Z = A.Z, b = .03, q = (P, N) => { const i = v.length / 10; for (const p of P) v.push(...p, ...N, 0, 0, 0, 0); x.push(i, i + 1, i + 2, i, i + 2, i + 3); };
    const col = (g, h) => { const i = v.length / 10; for (let k = 0; k <= n; k++) v.push(...g(k), 0, 0, 0, 0, ...h(k), 0, 0, 0, 0); for (let k = 0; k < n; k++) { const a = i + k * 2; x.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } }, nm = k => { const p = B[Math.max(0, k - 1)], r = B[Math.min(n, k + 1)], dx = r[0] - p[0], dy = r[1] - p[1], l = Math.hypot(dx, dy); return [-s * dy / l, s * dx / l]; };
    { const i = v.length / 10; for (let k = 0; k <= n; k++) { v.push(B[k][0] + s * b, B[k][1], Z, 0, 0, 1, 0, 0, 0, 0, X - s * b, B[k][1], Z, 0, 0, 1, 0, 0, 0, 0); } for (let k = 0; k < n; k++) { const a = i + k * 2; x.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } }
    { const i = v.length / 10; for (let k = 0; k <= n; k++) { const [a, c] = nm(k); v.push(B[k][0] + s * b, B[k][1], Z, a * .7, c * .7, .7, 0, 0, 0, 0, B[k][0], B[k][1], Z - b, a, c, 0, 0, 0, 0, 0, B[k][0], B[k][1], -Z, a, c, 0, 0, 0, 0, 0); } for (let k = 0; k < n; k++) for (const e of [0, 1]) { const a = i + k * 3 + e; x.push(a, a + 1, a + 3, a + 1, a + 4, a + 3); } }
    q([[X - s * b, A.y0, Z], [X, A.y0, Z - b], [X, A.y1, Z - b], [X - s * b, A.y1, Z]], [s * .7, 0, .7]); q([[X, A.y0, Z - b], [X, A.y0, -Z], [X, A.y1, -Z], [X, A.y1, Z - b]], [s, 0, 0]); q([[B[n][0], A.y1, Z - b], [X, A.y1, Z - b], [X, A.y1, -Z], [B[n][0], A.y1, -Z]], [0, 1, 0]); q([[B[0][0], A.y0, Z], [X, A.y0, Z], [X, A.y0, -Z], [B[0][0], A.y0, -Z]], [0, -1, 0]); return derecha3({ v, x }); }
};
class Pasa extends Ablanda {
  prep4(ob, ds) {
    const { R } = this; this.ob = ob; this.qo = ''; this.v = this.o('v', () => 1); const P = this.P = R.pick(BLANDURAS), a = hex(P[0]), b = hex(P[1]), lum = a[0] * .3 + a[1] * .59 + a[2] * .11; this.gi = R.pick([1, -1]); const m = this.O.mt3 && MATO[this.O.mt3] ? this.O.mt3 : R.pick(['oro', 'oro', 'cromo', 'cobre', 'laca', 'gelatina']); this.mo = { ...MATO[m], c: hex(MATO[m].c || P[6] || '#ff5470') }; this.cb = hex(m === 'cromo' ? (P[6] || '#ff8a3d') : MATO[m].c || P[6] || '#ff5470'); this.pm = R.pick(['marmol', 'marmol', 'terrazo', 'madera', 'liso']);
    this.luces({ bg0: a, bg1: b, cielo: mixL([.68, .70, .76], a, .3), tierra: mixL(b, [.45, .44, .46], .4), kc: [2.7, 2.6, 2.45], osc: lum < .5, bloom: .12 }); this.sitio3(this.gi * .3); let t = 0; this.TR = ds.map((d, i) => { const x = { n: i * 25, a: t, d: d / this.v }; t += x.d; return x; }); this.endT = t; this.fadeT = .001; this.pide(...this.TR.map(({ n }) => 'v_' + ob + '_' + n));
  }
  monta3() { }
  so(n, v, ...a) { super.so(n, this.ob === 'espiral' ? v * 1.35 : v, ...a); }
  update(dt) { super.update(dt); if (!this.listo || this.enc) return; const i = this.tramo(this.t), T = this.TT[i]; if (i < 4) return; const y = this.ev(T, (this.t - this.TR[4].a) * this.v, 1); if (y < (this.ob === 'espiral' ? 1.4 : 1.7)) { this.enc = 1; if (this.ob === 'espiral') this.so('encaja', .8, 0, .9); } }
  render(g) {
    const t3 = Tres.de(g), t = this.td(g); this.cam(g); if (!this.listo) return; const i = this.tramo(t), S = this.TR[i], T = this.TT[i], P = this.P, es = this.ob === 'espiral', D = es ? 26 : 23.4, el = es ? .15 : .09, cy = es ? 5.9 : 5.1, OR = hex(METAL3.oro), met = { mat: 'plastico', r: .16, me: 1 }, cil = cil3(t3), [, c1] = mallas(t3);
    const pc = hex({ marmol: '#f6f3ee', terrazo: '#ffffff', madera: '#a8703f', liso: P[2] }[this.pm]), pie = this.pm === 'liso' ? { mat: 'plastico', r: .22 } : { mat: this.pm, r: .22, C2: mul(pc, this.pm === 'madera' ? .55 : .6), C3: hex(P[3]), rel: .4 };
    Revelado.foto(t3, g, (t3, d) => {
      const tt = Math.max(S.a, t - d), a = this.gi * (es ? .30 + .22 * (t / this.endT - .5) : .24 + .16 * (t / this.endT - .5)), u = (tt - S.a) * this.v; t3.empieza({ ...this.F0, ojo: [Math.sin(a) * Math.cos(el) * D, cy + Math.sin(el) * D, Math.cos(a) * Math.cos(el) * D], centro: [0, cy, 0], campo: 27, R: 6, C: [0, cy - .6, 0], luz: [-this.gi * .7, 1.2, .8], ao: .9, blando: 1.4, banda: .5 }); this.si.y0 = es ? .7 : 0; this.lugar3(t3, tt);
      if (es) {
        const H = T.hoy, C = T.cu, m = C.length - 1; t3.pon(t3.malla('pedV', () => Cauce.pedestal(H, H.r, 2.3, T.yp, 1.3)), [{ c: pc }], pie); t3.pon(cil, [{ y: .73, s: [2.2, .03, 2.2], c: mul(pc, .25) }], pie); t3.pon(t3.malla('toroV', () => toro3(2.3, .045)), [{ y: .82, c: OR }], met); t3.pon(t3.malla('toroVH', () => toro3(H.r + .02, .035)), [{ x: H.x, y: T.yp + .005, z: H.z, c: OR }], met);
        /* poste y brazos que sujetan el tubo */
        const top = 8.5, I = [{ y: (T.yp + top) / 2, s: [.075, (top - T.yp) / 2, .075], c: OR }]; for (const k of [.16, .38, .60, .82]) { const c = C[Math.round(m * k)], l = Math.hypot(c[0], c[2]), an = Math.atan2(c[0], c[2]), h = Math.max(.05, l - T.rt) / 2, s = Math.SQRT1_2; I.push({ x: c[0] / l * h, y: c[1], z: c[2] / l * h, q: [s * Math.cos(an / 2), s * Math.sin(an / 2), -s * Math.sin(an / 2), s * Math.cos(an / 2)], s: [.04, h, .04], c: OR }); } t3.pon(cil, I, met); t3.pon(t3.malla('bolaG', () => Malla.esfera(64, 40)), [{ y: top + .05, s: .15, c: OR }], met);
        t3.pon(t3.malla('toroVB', () => toro3(T.rt + .25, .045)), [{ x: C[0][0], y: C[0][1] + .34, z: C[0][2], c: OR }], met);
      } else {
        const A = T.ra; for (const s of [-1, 1]) { t3.pon(t3.malla('medio' + s, () => Cauce.bloque(A, s)), [{ c: pc }], pie); t3.pon(t3.malla('filoV' + s, () => Cauce.tubo(Cauce.borde(A, s, 90).map(([x, y]) => [x + s * .02, y, A.Z]), .028, 10)), [{ c: OR }], met); }
        t3.pon(c1, [{ y: (A.y0 + A.y1) / 2, z: -A.Z - .10, s: [A.X, (A.y1 - A.y0) / 2, .10], c: hex(P[3]) }], { mat: 'plastico', r: .30, B: .03 }); const I = []; for (const s of [-1, 1]) for (const z of [-.5, .5]) I.push({ x: s * 1.8, y: (A.y0 + T.yp) / 2, z: z * 1.1, s: [.09, (A.y0 - T.yp) / 2, .09], c: OR }); t3.pon(cil, I, met);
        t3.pon(cil, [{ y: T.yp / 2, s: [2.75, T.yp / 2, 2.75], c: pc }], pie); t3.pon(t3.malla('toroVR', () => toro3(2.75, .045)), [{ y: .10, c: OR }], met);
      }
      const m = Suave.malla(T, u); if (es) for (let k = 1; k < m.v.length; k += 10) if (m.v[k] < .76) m.v[k] = .76; t3.pon(t3.viva('blandoE', m.v, m.x), [{ c: this.mo.c }], { mat: this.mo.mat || 'plastico', r: this.mo.r, me: this.mo.me || 0 });
      if (es) { const K = T.rt + .03, C = T.cu, m = C.length - 1; for (const [k, r] of [['a', K], ['b', K + .05]]) t3.pon(t3.malla('tuboV' + k, () => Cauce.tubo(C, r)), [{ c: [.86, .96, 1] }], { mat: 'cristal', al: .999, sin: 1, nz: 1 }); t3.pon(t3.malla('toroVF', () => toro3(K + .03, .03)), [{ x: C[m][0], y: C[m][1], z: C[m][2], c: OR }], met); t3.pon(t3.malla('bocaV', () => Malla.torno([[K + .21, .34], [K, 0]], 64)), [{ x: T.cu[0][0], y: T.cu[0][1], z: T.cu[0][2], c: [.90, .97, 1] }], { mat: 'cristal', al: .999, sin: 1, nz: 1 }); }
    }, { foco: D - 1, ap: .014, mx: .008, velo: [.79, .87] });
    const z = 1 + .10 * Math.exp(-(t - S.a) * 9); this.nivel(g, S.n, z, i ? this.TR[i - 1].n : 0, clamp((t - S.a) * 4));
  }
}
SCENES.tubo = class extends Pasa { init() { this.prep4('espiral', [1.7, 1.8, 2.2, 3.0, 4.1]); } };
SCENES.ranura = class extends Pasa { init() { this.prep4('ranura', [1.7, 1.8, 2.2, 2.7, 4.3]); } };
