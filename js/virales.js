/* virales.js: animaciones del apartado Prueba con la fórmula de los vídeos que más se ven: un solo protagonista, una prueba muy simple y un número que sube
   hasta que por fin sale. Piezas complejas que se entrelazan, cápsulas que bajan por tubos, sábanas, y dos bucles que no se acaban */
'use strict';

/* ===== Piezas que se entrelazan. Cada una es un puñado de celdas (la pieza, las unas; la mesa, las otras) que casan sin tocarse.
   Celda: dos carriles A y B de puntos [x, z, alto, bajo]; sp: en cuántos trozos convexos se parte para los choques ===== */
const Traba = {
  HU: .016,
  /* sim: cada cuántos grados vuelve a casar · e: grados que le faltan en cada intento · yi: altura del centro al empezar a entrar · yf: ya dentro */
  F: {
    capsulas: { sim: 180, e: [64, 37, 17, 7, 0], R: .98, H: 1.62, p: .245, n: 7, yc: .42, O: 1.62, H0: 7.3, hb: 1.62 },
    arcos: { sim: 60, e: [28, 19, 12, 6, 0], R: 1.50, nr: 5, r0: .20, ns: 12, H0: 5.4 },
    puas: { sim: 90, e: [43, 27, 15, 6, 0], R: 1.42, p: .258, H0: 4.8 },
    turbina: { sim: 40, e: [19, 13, 8, 4, 0], R: 1.50, r0: .30, n: 9, h: .60, H0: 4.8 }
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
    for (const { A, B } of L) {
      const n = A.length - 1, tg = (Q, i) => { const a = Q[Math.max(0, i - 1)], c = Q[Math.min(n, i + 1)], d = [c[0] - a[0], c[1] - a[1]], l = Math.hypot(...d) || 1; return { d: [d[0] / l, d[1] / l], hy: [(c[2] - a[2]) / l, (c[3] - a[3]) / l] }; };
      /* por cada lado, su normal hacia fuera; los extremos se meten también para que el canto cierre */
      const fila = (Q, O, i) => { const t = tg(Q, i), w = uni(O[i], Q[i]), k = t.d[0] * w[0] + t.d[1] * w[1], N = uni([0, 0], [w[0] - t.d[0] * k, w[1] - t.d[1] * k]), e = i === 0 ? 1 : i === n ? -1 : 0, p = [Q[i][0], Q[i][1]], dt = sum([0, 0], t.d, e * b), q = b; return { p, N, t, in1: [p[0] - N[0] * q + dt[0], p[1] - N[1] * q + dt[1]], yt: Q[i][2], yb: Q[i][3], e }; };
      const FA = A.map((_, i) => fila(A, B, i)), FB = B.map((_, i) => fila(B, A, i)), pared = F => { const o = [], N = f => [f.N[0], 0, f.N[1]], P = (f, y, k) => { const c = f.in1, p = f.p; return [p[0] + (c[0] - p[0]) * k, y, p[1] + (c[1] - p[1]) * k]; }; const alt = f => Math.min(b, (f.yt - f.yb) * .3); for (const f of F) o.push([P(f, f.yt, 1), [f.N[0] * .45, .9, f.N[1] * .45]]); for (const f of F) o.push([P(f, f.yt - alt(f) * .35, .35), [f.N[0], .7, f.N[1]]]); for (const f of F) o.push([P(f, f.yt - alt(f), 0), N(f)]); for (const f of F) o.push([P(f, f.yb + alt(f), 0), N(f)]); for (const f of F) o.push([P(f, f.yb + alt(f) * .35, .35), [f.N[0], -.7, f.N[1]]]); for (const f of F) o.push([P(f, f.yb, 1), [f.N[0] * .45, -.9, f.N[1] * .45]]); tira(o, n); };
      pared(FA); pared(FB);
      for (const [c, s] of [[0, 1], [1, -1]]) { const o = []; for (const F of [FA, FB]) for (let i = 0; i <= n; i++) { const f = F[i], g = FA[i].t, h = FB[i].t, hy = (g.hy[c] + h.hy[c]) / 2, lw = c ? FB[i].yb - FA[i].yb : FB[i].yt - FA[i].yt, W = uni(FA[i].p, FB[i].p), an = Math.hypot(FB[i].p[0] - FA[i].p[0], FB[i].p[1] - FA[i].p[1]) || 1; o.push([[f.in1[0], c ? f.yb : f.yt, f.in1[1]], [s * (-g.d[0] * hy - W[0] * lw / an), s, s * (-g.d[1] * hy - W[1] * lw / an)]]); } tira(o, n); }
      for (const i of [0, n]) { const a = FA[i], c = FB[i], e = i ? 1 : -1, d = [a.t.d[0] * e, 0, a.t.d[1] * e]; if (a.yt - a.yb < .02) continue; tira([[[a.p[0], a.yt - b, a.p[1]], d], [[c.p[0], c.yt - b, c.p[1]], d], [[a.p[0], a.yb + b, a.p[1]], d], [[c.p[0], c.yb + b, c.p[1]], d]], 1); tira([[[a.in1[0], a.yt, a.in1[1]], [d[0], 1, d[2]]], [[c.in1[0], c.yt, c.in1[1]], [d[0], 1, d[2]]], [[a.p[0], a.yt - b, a.p[1]], d], [[c.p[0], c.yt - b, c.p[1]], d]], 1); }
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
  elige() { return TRABAS[this.O.pz3] ? this.O.pz3 : this.R.pick(['capsulas', 'capsulas', 'arcos', 'arcos', 'puas', 'turbina', 'bola']); }
  init() { const { R } = this; this.pz3 = this.elige(); this.v = this.o('v', () => 1); const P = this.P = R.pick(LAMINAS), a = hex(P[0]), b = hex(P[1]), lum = a[0] * .3 + a[1] * .59 + a[2] * .11; this.gi = R.pick([1, -1]); this.luces({ bg0: a, bg1: b, cielo: mixL([.68, .70, .76], a, .3), tierra: mixL(b, [.45, .44, .46], .4), kc: [2.7, 2.6, 2.45], osc: lum < .5, bloom: .12 }); this.sitio3(this.gi * 0.35); this.endT = 11.8 / this.v; this.fadeT = .001; this.pide((this.pz3 === 'bola' ? 'lam_' : 'enc_') + this.pz3 + '_' + R.i(1, 3)); }
  monta3([T]) { if (T.id !== 'bola' && !T.P) { const e = T.e; Object.assign(T, Traba.crea(T.id), { e }); } if (!T.G) T.G = this.golpes(T, f => T.ev[f][0], 1.5, .11); }
  /* grados que le faltan al hueco para coincidir con la pieza */
  falta(T, u) { const a = this.ev(T, u, 3) % T.sim, e = (a + T.sim) % T.sim; return Math.min(e, T.sim - e); }
  update(dt) {
    const [T] = this.TT; if (!T) return; const u = this.t * this.v, mad = this.P[5] === 'madera'; this.toca('l', T.G, u, this.v, (q, x, en) => { const v = clamp(.22 + q * .075, .2, 1), k = q > 3; this.so(k ? 'toc' : 'taco', k ? v : v * .8, 0, (this.P[5] === 'metal' ? 1.25 : mad ? .86 : 1) * this.R.r(.96, 1.05), 0, en); });
    if (u > T.ti[4] - .02) { const vy = Math.abs(this.ev(T, u, 2)); if (vy > .06) this.cama('desliza', .9 * Math.pow(Math.min(1, vy / 3.2), .6), 2, 0, 1); }
    if (u > T.ti[4] && !this.enc && this.ev(T, u, 1) < (T.id === 'bola' ? 0 : T.yf) + .03) { this.enc = 1; this.so('encaja', 1, 0, mad ? .95 : 1.1); }
  }
  render(g) {
    const t3 = Tres.de(g), t = this.td(g), [T] = this.TT, P = this.P; this.cam(g); if (!T) return; const u0 = t * this.v, k3 = clamp((u0 - T.ti[4] - .4) / 2.2), k = k3 * k3 * (3 - 2 * k3), Z = TRABAS[T.id], D = lerp(...Z.D, k), el = lerp(...Z.el, k), cy = lerp(...Z.cy, k), cil = cil3(t3), OR = hex(METAL3.oro), met = { mat: 'plastico', r: .16, me: 1 }, lac = { mat: 'plastico', r: .20 }, me = hex(P[2]), MB = P[3] === 'liso' ? lac : { mat: P[3], r: .24, C2: mul(me, P[3] === 'madera' ? .5 : .6), C3: hex(P[4][1]), rel: .4 }, bo = T.id === 'bola', cl = P[5] === 'metal' ? { mat: 'plastico', r: .20 } : P[5] === 'madera' && P[3] === 'madera' ? { mat: 'plastico', r: .15, me: 1 } : { mat: 'madera', r: .26, rel: .35 }, c2 = hex(P[6]), M2 = { ...cl, ...(cl.mat === 'madera' ? { C2: mul(c2, .5) } : {}) };
    /* piezas, cada una con sus mallas; mesa: tapa con el hueco, y lo que asoma dentro */
    const mp = bo ? [t3.malla('lamP', () => Lam3.bola(T))] : [t3.malla('encP' + T.id, () => Traba.malla(T.P)), ...Traba.alma(T).map((p, i) => t3.malla('encA' + T.id + i, () => derecha3(Malla.torno(p, 96))))];
    const mm = bo ? [t3.malla('lamH', () => { const C = [...Array(120)].map((_, i) => { const a = i / 120 * TAU, c = Math.cos(a), s = Math.sin(a), r = T.R + .035; return [c * r, s * r, c, s]; }); return Lam3.hueco(C, T.RD, 1.3); }), t3.malla('lamL', () => Malla.torno([[T.RD - .04, 0], [T.RD - .012, -.012], [T.RD, -.04], [T.RD, -1.5], [T.RD - .1, -1.6]], 96))] : [t3.malla('encM' + T.id, () => derecha3(Malla.torno(Traba.mesa(T), 120)))];
    const mr = bo ? t3.malla('lamR', () => Lam3.rejilla(T)) : t3.malla('encR' + T.id, () => Traba.malla(T.M));
    Revelado.foto(t3, g, (t3, d) => {
      this.si.y0 = T.YS; const u = Math.max(0, (t - d) * this.v), a = this.gi * (.30 + .10 * u / 13); t3.empieza({ ...this.F0, ojo: [Math.sin(a) * Math.cos(el) * D, cy + Math.sin(el) * D, Math.cos(a) * Math.cos(el) * D], centro: [0, cy, 0], campo: 27, R: 4.6, C: [0, .3, 0], luz: [-this.gi * .75, 1.25, .6], ao: .95, blando: 1.3, banda: .5 });
      this.lugar3(t3, u / this.v);
      const f = clamp(u * T.fps, 0, T.nf - 1.001), i = Math.floor(f), al = f - i, A = T.D[i], B = T.D[i + 1], pos = n => { const j = n * 7, q = [0, 1, 2, 3].map(e => lerp(A[j + 3 + e], B[j + 3 + e], al)), l = 1 / Math.hypot(...q); return { x: lerp(A[j], B[j], al) / T.KP, y: lerp(A[j + 1], B[j + 1], al) / T.KP, z: lerp(A[j + 2], B[j + 2], al) / T.KP, q: q.map(v => v * l) }; }, b = pos(0);
      for (const m of mm) t3.pon(m, [{ ...b, c: me, o: [3, 1, 2] }], MB); t3.pon(mr, [{ ...b, y: b.y + (T.id === 'capsulas' ? T.yc : 0), c: bo ? me : c2, o: [7, 4, 1] }], bo ? MB : M2); if (bo) t3.pon(cil, [{ y: -1.34, s: [T.RD - .1, .04, T.RD - .1], c: mul(me, .35) }], lac);
      if (T.id === 'capsulas') t3.pon(t3.malla('encB', () => derecha3(Malla.torno([...Traba.alma(T)[0]].slice(0, -2).map(([x, y]) => [x, -y]).reverse(), 96))), [{ ...b, y: T.yc, c: mul(c2, .55) }], { ...M2, ...(M2.C2 ? { C2: mul(M2.C2, .55) } : {}) });
      t3.pon(t3.malla('toroL', () => toro3(T.RD, .035)), [{ y: -.30, c: OR }, { y: -1.38, c: OR }], met);
      for (let n = 0; n < 5; n++) { if (u < T.TT[n]) break; const p = pos(n + 1); if (p.y > 20) continue; const c = hex(P[4][n]), M = P[5], q = { ...p, c, o: [n * 3.7, n * 1.3, n * 2.1] }, mt = M === 'madera' ? { mat: 'madera', r: .28, C2: mul(c, .5), rel: .4 } : { mat: 'plastico', r: M === 'metal' ? .15 : .10, me: M === 'metal' ? 1 : 0 }; mp.forEach((m, i) => t3.pon(m, [{ ...q, c: i && T.id !== 'arcos' ? mul(c, T.id === 'turbina' ? 1 : .5) : c }], mt)); }
    }, { foco: D - .8, ap: .014, mx: .008, velo: [.79, .87] });
    /* se queda con el tanto por ciento del golpe un momento, y luego vuelve a contar */
    let n = 0; while (n < 4 && u0 > T.ti[n] + 1.05) n++; const cae = u0 >= T.ti[n], e = this.falta(T, cae ? T.ti[n] : u0), pc = Math.round(100 - e / (T.sim / 2) * 100), m = Math.max(.06, pc / 100), ok = n === 4 && u0 > T.ti[4] - .4; this.barra(g, pc + '%', 1 + (cae ? .14 * Math.exp(-(u0 - T.ti[n]) * 8) : 0), m, ok ? [.18, .80, .44] : cae ? [.94, .25, .27] : [1, .72, .20], 0);
  }
};
