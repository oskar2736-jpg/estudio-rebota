/* roscas.js: dos maneras más de encajar, las dos girando como un tornillo.
   anillo: un aro de aspas cae sobre una torre de aspas enroscadas; si llega clavado, baja dando vueltas hasta el fondo.
   bloque: una pieza retorcida cae en su hueco. El bloque está abierto por delante, así se ve cómo entra; al final se cierra y queda todo de una pieza */
'use strict';

const Rosca = {
  /* curva suave que pasa por los puntos [t, valor] */
  sua(L, y) { const n = L.length; let i = 0; while (i < n - 2 && y > L[i + 1][0]) i++; const a = L[Math.max(0, i - 1)], b = L[i], c = L[i + 1], d = L[Math.min(n - 1, i + 2)], h = c[0] - b[0], t = clamp((y - b[0]) / h), m = (p, q, s) => (q[1] - p[1]) * (s[1] - q[1]) <= 0 ? 0 : (s[1] - p[1]) / (s[0] - p[0] || 1) * h, m0 = i ? m(a, b, c) : c[1] - b[1], m1 = i < n - 2 ? m(b, c, d) : c[1] - b[1], u = t * t, w = u * t; return (2 * w - 3 * u + 1) * b[1] + (w - 2 * u + t) * m0 + (3 * u - 2 * w) * c[1] + (w - u) * m1; },
  /* malla de una rejilla de puntos f(i, j), con sus normales; ce: la vuelta i se cierra */
  reja(a, b, f, ce, s = 1) {
    const P = [], v = [], x = []; for (let j = 0; j <= b; j++) for (let i = 0; i <= a; i++) P.push(f(i, j)); const at = (i, j) => P[j * (a + 1) + i];
    for (let j = 0; j <= b; j++) for (let i = 0; i <= a; i++) { const p = at(i, j), q = at(ce ? (i + 1) % a : Math.min(a, i + 1), j), r = at(ce ? (i + a - 1) % a : Math.max(0, i - 1), j); let n = [0, 0, 0]; for (const [m, k] of [[Math.min(b, j + 1), Math.max(0, j - 1)], [Math.min(b, j + 2), Math.max(0, j - 2)]]) { n = V3.cr(V3.sub(at(i, m), at(i, k)), V3.sub(q, r)); if (Math.hypot(...n) > 1e-9) break; } const l = s / (Math.hypot(...n) || 1); v.push(p[0], p[1], p[2], n[0] * l, n[1] * l, n[2] * l, 0, 0, 0, 0); }
    for (let j = 0; j < b; j++) for (let i = 0; i < a; i++) { const p = j * (a + 1) + i, q = p + a + 1; if (s > 0) x.push(p, q, p + 1, p + 1, q, q + 1); else x.push(p, p + 1, q, p + 1, q + 1, q); } return { v, x };
  },
  /* un aspa: va de la línea de dentro D(t) a la de fuera F(t), las dos en [radio, altura], y se tuerce con la altura (k) y con el radio (c) */
  aspa(D, F, ny, da, k, c, g) {
    const nr = 9, L = []; for (let i = 0; i <= nr; i++) L.push([1, i / nr, 0]); for (let i = 1; i < 4; i++) L.push([1, 1, i / 4]); for (let i = 0; i <= nr; i++) L.push([-1, 1 - i / nr, 0]); for (let i = 1; i < 4; i++) L.push([-1, 0, i / 4]); L.push(L[0]);
    return Rosca.reja(L.length - 1, ny, (i, j) => {
      const [s, u, e] = L[i], d = D(j / ny), f = F(j / ny), l = Math.hypot(f[0] - d[0], f[1] - d[1]) || 1e-6, b = Math.min(.03, l * .45), w = r => Math.max(.004, da / 4 * r - g), pt = q => [d[0] + (f[0] - d[0]) * q, d[1] + (f[1] - d[1]) * q]; let q, x;
      if (e) { const a = e * PI / 2 * 2, o = u ? 1 : -1, r = pt(u)[0], m = Math.min(b, w(r)); q = u ? 1 - (b - b * Math.sin(a)) / l : (b - b * Math.sin(a)) / l; x = s * (w(r) - m) * Math.cos(a) + s * m * Math.cos(a); }
      else { q = (b + (l - 2 * b) * u) / l; x = s * w(pt(q)[0]); }
      const [r, y] = pt(q), h = x / Math.max(.05, r) - k * y + c * r; return [Math.cos(h) * r, y, Math.sin(h) * r];
    }, 1, 1);
  },
  /* volumen de girar una sección cerrada P de puntos [radio, altura] */
  gira: P => (P = P.filter((p, i) => { const q = P[(i + 1) % P.length]; return Math.hypot(p[0] - q[0], p[1] - q[1]) > 1e-4; }), (x, y, z) => Vol.pol(Math.hypot(x, z), y, P)),
  /* puntos de la piel de girar la línea P, para los choques */
  piel(P, n = 44) { const v = []; for (let i = 0; i < P.length; i++) { const a = P[i], b = P[(i + 1) % P.length], m = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / .07)); for (let j = 0; j < m; j++) { const r = lerp(a[0], b[0], j / m), y = lerp(a[1], b[1], j / m); for (let e = 0; e < n; e++) { const t = e / n * TAU; v.push(Math.cos(t) * r, y, Math.sin(t) * r, 0, 0, 0, 0, 0, 0, 0); } } } return { me: [{ v }] }; },
  /* torres: [altura de 0 a 1, radio] */
  TOR: {
    cono: [[0, 1.02], [.5, .62], [.85, .32], [1, .19]], bala: [[0, .90], [.35, .88], [.7, .64], [.92, .34], [1, .19]], gota: [[0, .60], [.24, .98], [.52, .74], [.8, .36], [1, .19]], faro: [[0, 1.06], [.18, .80], [.48, .52], [.70, .64], [.88, .40], [1, .19]],
    peonza: [[0, .48], [.28, .68], [.52, 1.0], [.70, .74], [.9, .32], [1, .19]], aguja: [[0, 1.12], [.22, .62], [.6, .38], [1, .19]], ondas: [[0, .98], [.2, .72], [.36, .90], [.54, .56], [.69, .66], [.86, .34], [1, .19]],
  },
  /* aros: línea de dentro y línea de fuera, de abajo arriba; o: radio del agujero */
  ARO: {
    rosquilla: o => { const a = .53, R = o + a; return [t => [R - a * Math.sin(t * PI), a - a * Math.cos(t * PI)], t => [R + a * Math.sin(t * PI), a - a * Math.cos(t * PI)]]; },
    bola: o => { const R = .98, h = Math.sqrt(R * R - o * o), a = Math.asin(h / R); return [t => [o, h * Math.sin(lerp(-a, a, t)) / Math.sin(a) + h], t => { const e = lerp(-a, a, t); return [R * Math.cos(e) + 1e-3, R * Math.sin(e) + h]; }]; },
    plato: o => [t => [o, .34 - .34 * Math.cos(t * PI)], t => [o + (1.36 - o) * Math.pow(Math.sin(t * PI), .62), .34 - .34 * Math.cos(t * PI)]],
    rombo: o => [t => [o, 1.30 * t], t => [o + 1.02 * Math.min(1, (1 - Math.abs(2 * t - 1)) * 1.04), 1.30 * t]],
    carrete: o => { const f = Rosca.redon([[o, 0], [1.16, 0], [1.16, .22], [.66, .58], [1.02, .96], [1.02, 1.14], [o, 1.14]], .07); return [t => [o, 1.14 * t], f]; },
    campana: o => { const f = Rosca.redon([[1.0, 0], [1.30, 0], [1.24, .20], [.86, .62], [.62, 1.12], [o, 1.22]], .06), g = Rosca.redon([[1.0, 0], [.78, .34], [.50, .70], [o, .86], [o, 1.22]], .05); return [g, f]; },
    disco: o => { const f = Rosca.redon([[o, 0], [.80, .10], [1.38, .34], [1.38, .46], [.80, .66], [o, .84]], .05); return [t => [o, .84 * t], f]; },
    corona: o => { const f = Rosca.redon([[o, 0], [.92, 0], [1.30, .92], [1.12, 1.0], [.74, .52], [o, .46]], .05); return [t => [o, .46 * t], f]; },
  },
  /* línea de puntos con las esquinas redondeadas, recorrida de 0 a 1 a paso regular */
  redon(P, r) { const Q = []; P.forEach((p, i) => { const a = P[i - 1], b = P[i + 1]; if (!a || !b) return Q.push(p); const u = Math.hypot(a[0] - p[0], a[1] - p[1]), w = Math.hypot(b[0] - p[0], b[1] - p[1]), m = Math.min(r, u * .45, w * .45), A = [p[0] + (a[0] - p[0]) * m / u, p[1] + (a[1] - p[1]) * m / u], B = [p[0] + (b[0] - p[0]) * m / w, p[1] + (b[1] - p[1]) * m / w]; for (let j = 0; j <= 4; j++) { const t = j / 4, s = 1 - t; Q.push([0, 1].map(k => s * s * A[k] + 2 * s * t * p[k] + t * t * B[k])); } }); const S = [0]; for (let i = 1; i < Q.length; i++) S.push(S[i - 1] + Math.hypot(Q[i][0] - Q[i - 1][0], Q[i][1] - Q[i - 1][1])); const T = S[S.length - 1]; return t => { const s = clamp(t) * T; let i = 1; while (i < S.length - 1 && S[i] < s) i++; const k = clamp((s - S[i - 1]) / (S[i] - S[i - 1] || 1)); return [lerp(Q[i - 1][0], Q[i][0], k), lerp(Q[i - 1][1], Q[i][1], k)]; }; },
};

/* [fondo arriba, fondo abajo, aspas de la torre (se alternan), aspas del aro, pie, material de la torre, material del aro] */
const ROSCAS = [
  ['#dfe5ea', '#a7b3c0', ['#b5683a'], ['#e3e7ee'], '#8a4a28', 'madera', 'metal'], ['#ffe3cd', '#efb08c', ['#f0c795', '#a85a34'], ['#f5b63f'], '#7a4326', 'madera', 'metal'], ['#2b2433', '#15111b', ['#d98a4e'], ['#f0967a'], '#5a2f1c', 'madera', 'metal'],
  ['#d8ecf5', '#93bfd8', ['#ffffff', '#2f7bff'], ['#ff7a3d'], '#1d3f7a', 'laca', 'laca'], ['#f6d9e6', '#e296b7', ['#ff5d93', '#ffd3e0'], ['#f5b63f'], '#8a1f4d', 'laca', 'metal'], ['#d9f0e2', '#90c9a8', ['#0f8a6a', '#bff0d6'], ['#f0c795'], '#0b5140', 'laca', 'madera'],
  ['#1b2440', '#0c1122', ['#4b6bff', '#8fd0ff'], ['#e3e7ee'], '#1a2450', 'laca', 'metal'], ['#fff0c9', '#f0c66a', ['#22324f'], ['#f5b63f'], '#16213a', 'laca', 'metal'], ['#ebe1f8', '#b79ee0', ['#7a45e0', '#d9c2ff'], ['#ffb84d'], '#43217f', 'laca', 'laca'],
  ['#f3e7da', '#cfae8c', ['#6b3f24', '#d9a066'], ['#ecd0a4', '#8a4f2b'], '#4a2a17', 'madera', 'madera'], ['#d2f1f1', '#83c9cb', ['#ff6b5e', '#ffc15e', '#3aa6a0', '#5b4bb7'], ['#fff6e6'], '#21485a', 'laca', 'laca'], ['#e7e9ee', '#b3bac6', ['#1b1f2a'], ['#ff4b4b', '#ffd6c9'], '#0f1219', 'laca', 'laca'],
];
const matR = (m, i = 0) => m === 'metal' ? { mat: 'plastico', r: .15, me: 1 } : m === 'madera' ? { mat: 'madera', r: .26, rel: .4 } : { mat: 'plastico', r: .15 };

/* lo común de los dos: varias tomas que no encajan, con choques de verdad, y la última, que entra girando.
   Cada modo dice: su, altura en que se posa; te, donde empieza a entrar; W, lo que gira la base mientras tanto; Wp, lo que gira la pieza al caer; PR, los números; fa(k), lo que le falta por girar */
class Enrosca extends SCENES.pliega {
  ensaya() {
    const { R, su, te, W, Wp } = this, kt = this.dn.k, H = 1 / 480, G = 11.5, U = this.PR.length - 1, M = [], gol = [], roz = [], gir = [], in4 = [], pr = te - su, y1 = te + 1.15, v0 = 1, C = new Rigida(this.pt[1], this.pt[0], YPIE), tc = (Math.sqrt(v0 * v0 + 2 * G * (y1 - te)) - v0) / G; let t = 0, n = 0, rep = 0;
    for (let k = 0; k <= U; k++) {
      while (n % 4) n++, t += H; const t0 = t, n0 = n, m0 = M.length, o0 = gol.length; let g1 = 0, fin = 0, ul = -1, fu = 0; const fi = this.fi0 + (k < U ? R.r(-.2, .2) * this.fiv : 0), fa = this.fa(k), a0 = fi - (W ? Math.sign(W) * fa + W * tc : 0), f0 = fi + (W ? 0 : fa * Math.sign(Wp)) - Wp * tc; if (this.hondo) C.b = this.hondo(k);
      if (k < U) {
        const b = [.34, .29, .25, .20, .15][k] * R.r(.8, 1.15), d = R.r(0, TAU), s = Math.sin(b / 2), q0 = [Math.cos(d) * s, 0, Math.sin(d) * s, Math.cos(b / 2)], c = Math.cos(f0 / 2), z = Math.sin(f0 / 2), q = [q0[0] * c - q0[2] * z, q0[3] * z, q0[2] * c + q0[0] * z, q0[3] * c], la = R.r(0, TAU), lr = R.r(...this.lr), lx = Math.cos(la) * lr, lz = Math.sin(la) * lr; C.suelta(lx, y1 + C.c[1], lz, q, [0, -v0, 0], [R.r(-.5, .5), Wp || R.r(-.2, .2), R.r(-.5, .5)]);
        for (;;) { const a = a0 + W * (t - t0), go = C.paso(H, a, W, G); t += H; if (go > .55) { if (!g1) g1 = t; if (t - ul > .075) { gol.push([t, go, 0]); ul = t; } else { const q = gol[gol.length - 1]; q[1] = Math.max(q[1], go); } } if (!g1 && t > t0 + 1.2) g1 = t; if (++n % 4 === 0) { M.push([...C.sitio(), ...C.q, a + W * H]); roz.push(0); gir.push(0); } if (Math.hypot(C.x[0], C.x[2]) > 3.1) fu += H; if (g1 && (t > g1 + 1.65 || fu > .10 && t > g1 + .9) && n % 4 === 0) break; }
      } else {
        const vm = Math.max(.5, pr / 1.45), rl = y => { const q = clamp((y - te) / .6); return kt * (Math.min(pr, y - su) + .6 * (q - q * q * q + q * q * q * q / 2)); }; let y = y1, v = -1, a = a0, g = fi, w = W; while (!fin || t < fin + this.cola) { v -= G * H; if (y < te) { if (!g1) g1 = t; const h = clamp((te - y) / .10); if (v < -vm) v += (-vm - v) * (1 - Math.exp(-H * 42 * h)); } y += v * H; if (y <= su) { y = su; if (!fin) { fin = t; gol.push([t, -v, 1]); } v = 0; } const s = this.vuelta(fin ? t - fin : -1); w += (s - w) * H * (fin ? 6 : 1.1) * (g1 ? 1 : 0); a += w * H; if (g1) g = a; t += H; if (++n % 4 === 0) { const q = (g + rl(y)) / 2; M.push([0, y, 0, 0, Math.sin(q), 0, Math.cos(q), a]); roz.push(!fin && y < te ? -v : fin && this.roce ? this.roce(t - fin) : 0); gir.push(0); } }
      }
      /* si en una toma mala la pieza acaba colándose sola, esa toma no vale: se vuelve a tirar */
      if (k < U && this.cuela && rep < 6 && M.slice(m0).some(q => this.cuela(q))) { rep++; k--; t = t0; n = n0; M.length = roz.length = gir.length = m0; gol.length = o0; continue; }
      rep = 0; in4.push([t0, g1, fin || t]);
    } return { M, gol, roz, gir, in4, T: t, alto: y1 + this.y1, fin: su + this.y1 };
  }
}

/* ===== El anillo que se enrosca ===== */
SCENES.anillo = class extends Enrosca {
  init() {
    const { R } = this; this.v = this.o('v', () => 1); const P = this.P = R.pick(ROSCAS), a = hex(P[0]), b = hex(P[1]), lum = a[0] * .3 + a[1] * .59 + a[2] * .11; this.gi = R.pick([1, -1]); this.la = R.pick([1, -1]);
    this.luces({ bg0: a, bg1: b, cielo: mixL([.68, .70, .76], a, .3), tierra: mixL(b, [.45, .44, .46], .4), kc: [2.7, 2.6, 2.45], osc: lum < .5, bloom: .12 }); this.sitio3(this.gi * .35); this.si.y0 = 0;
    const ar = this.ar = this.o('ar', () => R.pick(Object.keys(Rosca.ARO))), to = this.to = this.o('tr', () => R.pick(Object.keys(Rosca.TOR))), N = this.N = R.pick([14, 16, 18, 20]), da = TAU / N, sg = R.pick([1, -1]), k = this.kt = sg * R.r(.80, 1.12), c = R.pick([1, -1]) * R.pick([R.r(0, .25), R.r(.5, 1.0)]), rc = .19, o = .245, H = this.H = 2.35, y0 = .13, T = Rosca.TOR[to], F = t => [Rosca.sua(T, t), y0 + (H - y0) * t], D = t => [rc - .03, y0 + (H - y0) * t], [Da, Fa] = Rosca.ARO[ar](o), g = .010;
    this.my = Rosca.aspa(D, F, 64, da, k, c, g); this.ma = Rosca.aspa(Da, Fa, 44, da, k, c, g); this.idm = [to, ar, N, k.toFixed(3), c.toFixed(3)].join('_'); this.da = da;
    /* para los choques, macizos: la torre con su poste y su plato, y el aro */
    const n = 40, S = [...Array(n + 1)].map((_, i) => i / n), sec = (d, f) => [...S.map(f), ...S.map(d).reverse()], rp = this.rp = T[0][1] + .10, ba = [[0, 0], [rp, 0], [rp, y0], ...S.map(F), [rc, H + .06], [0, H + .20]], aa = sec(Da, Fa), ya = this.ya = Math.max(...aa.map(p => p[1])), ra = this.rh = Math.max(...aa.map(p => p[0]));
    this.pt = [{ f: Rosca.gira(ba), L: Rosca.piel(ba), G: [0, rp, H + .2, rp] }, { f: Rosca.gira(aa), L: Rosca.piel(aa), G: [0, ra, ya, ra] }]; this.pt.forEach(q => { q.G[0] = q.f; });
    /* los grados que faltan son los de verdad: entre aspa y aspa hay 360 / N */
    const gm = 180 / N; this.PR = [.86, .62, .42, .24].map(q => Math.round(q * gm)).concat(.5, 0); this.gm = gm; this.dn = { per: 360 / N, k }; this.su = YPIE + y0; this.te = YPIE + H; this.W = .62 * this.la; this.Wp = 0; this.fi0 = this.gi * .42 - this.W * .55; this.fiv = 1; this.fa = k => this.PR[k] * PI / 180; this.lr = [.06, .24]; this.cola = 3.4; this.vuelta = s => s < 0 ? this.W * .34 : Math.sign(this.W) * (.16 + 1.9 * Math.sin(PI * clamp((s - .4) / 2.8)) ** 2); this.y1 = ya;
    this.pal = R.pick([0, 1]); this.oy = [R.r(0, 40), R.r(0, 40), R.r(0, 40)];
    this.fz3 = this.ensaya(); this.fz3.fin = Math.max(this.fz3.fin, YPIE + H + .2); this.rx = Math.max(...[...Array(41)].map((_, i) => F(i / 40)[0])); this.hx = aa.reduce((a, b) => b[0] > a[0] ? b : a); this.endT = this.fz3.T / this.v; this.fadeT = .001; this.TT = []; this.listo = true;
  }
  render(g) {
    const t3 = Tres.de(g), t = this.td(g), E = this.fz3, P = this.P, u0 = clamp(t * this.v, 0, E.T), OR = hex(METAL3.oro), met = matR('metal'), cil = cil3(t3), su = k => k * k * (3 - 2 * k), UL = E.in4.length - 1, [, ge, pl] = E.in4[UL], n = this.toma(u0), [t0, gp] = E.in4[n]; this.cam(g);
    const k = su(clamp((u0 - ge + .1) / (pl - ge + .7))), alt = E.alto + .1, D = lerp(Math.max(12.0, alt * 2.45), Math.max(10.4, E.fin * 3.5, this.rh * 8.4), k), cy = lerp(alt * .47, E.fin * .52, k), el = lerp(.34, .46, k), H = this.H, rp = this.rp;
    const my = t3.malla('rt' + this.idm, () => this.my), ma = t3.malla('ra' + this.idm, () => this.ma), po = t3.malla('rp' + rp.toFixed(2), () => derecha3(Malla.torno([...[...Array(9)].map((_, i) => { const a = PI / 2 * (1 - i / 8); return [Math.cos(a) * .185, H + .03 + Math.sin(a) * .185]; }), [.185, H + .02], [.185, .12, 1], [.19, .12, 1], [rp - .03, .12, 1], [rp - .009, .111], [rp, .09], [rp, 0, 1]], 80))), C1 = P[2].map(hex), C2 = P[3].map(hex), pie = hex(P[4]), mp = P[5] === 'madera' ? matR('madera') : { mat: 'plastico', r: .20 };
    Revelado.foto(t3, g, (t3, d) => {
      const u = Math.max(t0, u0 - d * this.v), a = this.gi * (.52 - (n === UL ? .026 : .016) * (u - t0)); t3.empieza({ ...this.F0, ojo: [Math.sin(a) * Math.cos(el) * D, cy + Math.sin(el) * D, Math.cos(a) * Math.cos(el) * D], centro: [0, cy, 0], campo: 27, R: 4.2, C: [0, 2.0, 0], luz: [-this.gi * .8, 1.25, .70], ao: .95, blando: 1.2, banda: .5 }); this.lugar3(t3, u / this.v);
      const [x, y, z, a1, a2, a3, a4, b] = this.lee3(E.M, u), l = 1 / Math.hypot(a1, a2, a3, a4), q = [a1 * l, a2 * l, a3 * l, a4 * l], qb = qEje(0, 1, 0, b), da = this.da, o = this.oy;
      t3.pon(cil, [{ y: .17, s: [1.50, .17, 1.50], q: qb, c: pie, o: [3, 1, 2] }, { y: .38, s: [1.37, .06, 1.37], q: qb, c: pie, o: [7, 1, 2] }], mp); t3.pon(t3.malla('toroT', () => toro3(1.405, .042)), [{ y: .335, c: OR }], met); t3.pon(po, [{ y: YPIE, q: qb, c: OR }], met);
      t3.pon(my, [...Array(this.N)].map((_, j) => ({ y: YPIE, q: qEje(0, 1, 0, b + j * da), c: C1[j % C1.length], o: [o[0] + j * 1.7, o[1], o[2] + j * 2.3] })), matR(P[5]));
      if (this.hx[0] > this.rx + .05) t3.pon(t3.malla('ro' + this.hx[0].toFixed(3), () => toro3(this.hx[0] - .012, .036)), [{ ...this.lleva(q, [0, this.hx[1], 0], [x, y, z]), q, c: OR }], met);
      t3.pon(ma, [...Array(this.N)].map((_, j) => ({ x, y, z, q: qMul(q, qEje(0, 1, 0, (j + .5) * da)), c: C2[j % C2.length], o: [o[1] + j * 1.3, o[2], o[0] + j * 2.9] })), matR(P[6]));
    }, { foco: D - .7, ap: .010, mx: .007, velo: [.80, .88] });
    this.cuenta(g, u0, n, gp, UL);
  }
  lleva([i, j, k, l], [a, b, c], [x, y, z]) { const tx = 2 * (j * c - k * b), ty = 2 * (k * a - i * c), tz = 2 * (i * b - j * a); return { x: x + a + l * tx + j * tz - k * ty, y: y + b + l * ty + k * tx - i * tz, z: z + c + l * tz + i * ty - j * tx }; }
  cuenta(g, u0, n, gp, UL) { const PR = this.PR, cae = u0 >= gp, x = cae ? PR[n] : Math.min(this.gm * 2, Math.max(1, Math.ceil(PR[n] + Math.abs(this.W) * (gp - u0) * 180 / PI))), col = !cae ? [1, .72, .20] : n === UL ? [.18, .80, .44] : [.94, .25, .27]; this.barra(g, x + '°', 1 + (cae ? .14 * Math.exp(-(u0 - gp) * 8) : 0), Math.max(.06, 1 - x / this.gm / 2.05), col, 0); }
};

/* ===== El bloque abierto ===== */
/* secciones, con radio 1 más o menos: [función, cada cuántos grados se repite] */
const SECCI = {
  estrella: [(u, v) => Vol.estrella(u, v, 1.06), 72], triangulo: [(u, v) => Vol.une3(Vol.poli(u, v, 3, .56), Math.hypot(u, v) - .98, .10), 120], cuadrado: [(u, v) => Vol.une3(Math.abs(u) - .70, Math.abs(v) - .70, .10), 90], hexagono: [(u, v) => Vol.poli(u, v, 6, .82), 60], trebol: [(u, v) => Vol.une(Vol.trebol(u, v, 3, .50, .44, .16), Math.hypot(u, v) - .40, .12), 120], flor: [(u, v) => Vol.une(Vol.trebol(u, v, 5, .62, .32, .14), Math.hypot(u, v) - .52, .12), 72], cuatro: [(u, v) => Vol.une(Vol.trebol(u, v, 4, .56, .38, .12), Math.hypot(u, v) - .44, .12), 90],
  engranaje: [(u, v) => Vol.rueda(u, v, 8, .84, .12), 45], cruz: [(u, v) => Vol.une(Vol.caja(u, 0, v, .94, 1, .32, .08), Vol.caja(u, 0, v, .32, 1, .94, .08), .12), 90], corazon: [(u, v) => Vol.corazon(u, v, 1.02), 180], molino: [(u, v) => { const l = Math.hypot(u, v); return (l - .72 - .24 * Math.sin(3 * Math.atan2(v, u) + 2.6 * l)) * .62; }, 120], ola: [(u, v) => { const l = Math.hypot(u, v); return (l - .76 - .18 * Math.sin(5 * Math.atan2(v, u) - 2.2 * l)) * .62; }, 72], ese: [(u, v) => { const l = Math.hypot(u, v); return (l - .70 - .27 * Math.cos(2 * Math.atan2(v, u) + 2.8 * l)) * .58; }, 180], ameba: [(u, v) => { const a = Math.atan2(v, u); return (Math.hypot(u, v) - .78 - .12 * Math.cos(2 * a + 1) - .11 * Math.cos(3 * a) - .05 * Math.sin(5 * a)) * .72; }, 180], gota: [(u, v) => { const a = Math.atan2(v, u); return (Math.hypot(u, v) - .70 - .16 * Math.cos(a) - .14 * Math.exp(-6 * (1 - Math.cos(a)))) * .72; }, 180],
};
/* cómo se ensancha hacia arriba, y con qué remata por encima del bloque: [altura de 0 a 1, radio] */
const TALLE = { recto: [[0, .58], [1, 1]], copa: [[0, .50], [.34, .56], [.72, .74], [1, 1]], barriga: [[0, .44], [.30, .80], [.70, .94], [1, 1]], pasos: [[0, .50], [.20, .52], [.34, .70], [.54, .72], [.68, .88], [.86, .90], [1, 1]], punta: [[0, .20], [.40, .66], [1, 1]] };
const REMATE = { punta: [[0, 1.05], [.10, 1.08], [.42, .90], [.74, .52], [1, .10]], cupula: [[0, 1.05], [.10, 1.08], [.45, .97], [.78, .70], [1, .34]], seta: [[0, 1.06], [.09, 1.06], [.28, .66], [.40, .66], [.60, 1.04], [.82, .84], [1, .30]], cebolla: [[0, 1.06], [.09, 1.06], [.24, .70], [.50, 1.0], [.74, .52], [1, .07]], llano: [[0, 1.05], [.7, 1.09], [1, 1.0]], copa: [[0, 1.06], [.09, 1.06], [.38, .60], [.76, .84], [1, 1.04]] };
/* bloques vistos desde arriba */
const PLANTA = { caja: (x, z) => Vol.caja(x, 0, z, 1.0, 1, .94, .10), rueda: (x, z) => Math.hypot(x, z) - 1.08, octogono: (x, z) => Vol.poli(x, z, 8, 1.05), hexagono: (x, z) => Vol.poli(z, x, 6, .98), cojin: (x, z) => Vol.caja(x, 0, z, 1.0, 1, .98, .42) };
/* [fondo arriba, fondo abajo, dos colores del bloque, dos de la pieza, pie, material del bloque, material de la pieza] */
const TABLON = [
  ['#e9e2d8', '#c4b39c', ['#7a4326', '#d9a066'], ['#f3e2c4', '#c98a4a'], '#4a2a17', 'madera', 'madera'], ['#d3e6f2', '#8db5d2', ['#e8c795', '#b5683a'], ['#2f7bff', '#d6e8ff'], '#16345f', 'madera', 'laca'], ['#fbdcc4', '#eda37c', ['#fff3e2', '#ff8a5c'], ['#a85a34', '#f0c795'], '#7a2f18', 'laca', 'madera'],
  ['#e4dcf6', '#b2a0e0', ['#7a45e0', '#e6d9ff'], ['#ffc15e', '#fff1cf'], '#3b1d74', 'laca', 'laca'], ['#d6f0e4', '#8fcbb0', ['#0f6d57', '#cdeedd'], ['#f3dcb2', '#b5683a'], '#0a4236', 'laca', 'madera'], ['#262b3f', '#10131f', ['#1c2438', '#3b4d78'], ['#f5b63f', '#f5b63f'], '#0e1220', 'laca', 'metal'],
  ['#f9d6e0', '#e594b2', ['#ff5d93', '#ffe3ec'], ['#5a2f1c', '#d98a4e'], '#8a1f4d', 'laca', 'madera'], ['#fff0cb', '#efc76c', ['#a85a34', '#ecd0a4'], ['#e3e7ee', '#e3e7ee'], '#5a2f1c', 'madera', 'metal'], ['#d2f1f1', '#82c8cc', ['#ffffff', '#3aa6a0'], ['#ff6b5e', '#ffd9b8'], '#12504f', 'laca', 'laca'],
  ['#e6e8ed', '#afb7c4', ['#1b1f2a', '#59627a'], ['#ff4b4b', '#fff0ea'], '#0f1219', 'laca', 'laca'], ['#efe6da', '#cbb193', ['#4a2a17', '#8a4f2b'], ['#7fd1b9', '#f4fff9'], '#2c170b', 'madera', 'laca'], ['#2f2138', '#150e1b', ['#d98a4e', '#6b3f24'], ['#f0967a', '#f0967a'], '#3a1d10', 'madera', 'metal'],
];
Rosca.sumas = new Map();
/* pieza y las dos mitades del bloque, a franjas de dos colores que coinciden de una a otra */
Rosca.bloque = (id, { se, ta, re, pl, h, hr, r, k, fr, zc }) => {
  let m = Rosca.sumas.get(id); if (m) return m; const sec = SECCI[se][0], T = TALLE[ta], Q = REMATE[re], B = PLANTA[pl], L = h + hr, rad = y => y <= h ? r * Rosca.sua(T, clamp(y / h)) : r * lerp(1, Rosca.sua(Q, clamp((y - h) / hr)), clamp((y - h) / .04)), fp = (x, y, z) => { const s = rad(y), a = -k * y, c = Math.cos(a), n = Math.sin(a), u = (x * c + z * n) / s, v = (z * c - x * n) / s; return Vol.une3(sec(u, v) * s * .84, Math.abs(y - L / 2) - L / 2, .035); }, hu = (x, y, z) => y > h ? sec((x * Math.cos(-k * h) + z * Math.sin(-k * h)) / r, (z * Math.cos(-k * h) - x * Math.sin(-k * h)) / r) * r * .84 : Math.max(sec((x * Math.cos(-k * y) + z * Math.sin(-k * y)) / rad(y), (z * Math.cos(-k * y) - x * Math.sin(-k * y)) / rad(y)) * rad(y) * .84, .012 - y + .02), bl = (x, y, z) => Vol.une3(B(x, z), Math.abs(y - h / 2) - h / 2, .05), f0 = (x, y, z) => Vol.une3(Vol.quita(bl(x, y, z), hu(x, y, z) - .010, .03), z - zc, .012), f1 = (x, y, z) => Vol.une3(Vol.quita(bl(x, y, z), hu(x, y, z) - .016, .03), zc - z, .012);
  /* la piel se parte por alturas, y cada trozo lleva el color de su franja */
  const pinta = G => { const { V, T } = Maciza.piel(G), P = [{ v: [], x: [] }, { v: [], x: [] }], ma = [new Map(), new Map()]; for (const t of T) { let C = t.map(i => V[i]), n = Math.floor(Math.min(...C.map(p => p[1])) / fr + .5 + 1e-7); while (C) { const y = (n + .5) * fr, [A, D] = Maciza.corta(C, C.map(p => p[1] - y)); if (A) { const { v, x } = P[n & 1], M = ma[n & 1], I = A.map(p => { const key = p[0].toFixed(5) + p[1].toFixed(5) + p[2].toFixed(5); let i = M.get(key); if (i === undefined) { i = v.length / 10; M.set(key, i); v.push(...p, 0, 0, 0, 0); } return i; }); for (let i = 2; i < I.length; i++) x.push(I[0], I[i - 1], I[i]); } C = D; n++; } } return P; };
  const rm = r * 1.2; m = { fp, f0, rad, bl, hu, L, P: pinta([fp, rm, L, rm]), A: pinta([f0, 1.12, h, 1.12]), D: pinta([f1, 1.12, h, 1.12]) }; Rosca.sumas.set(id, m); if (Rosca.sumas.size > 6) Rosca.sumas.delete(Rosca.sumas.keys().next().value); return m;
};
SCENES.bloque = class extends Enrosca {
  init() {
    const { R } = this; this.v = this.o('v', () => 1); const P = this.P = R.pick(TABLON), a = hex(P[0]), b = hex(P[1]), lum = a[0] * .3 + a[1] * .59 + a[2] * .11; this.gi = R.pick([1, -1]); this.la = R.pick([1, -1]);
    this.luces({ bg0: a, bg1: b, cielo: mixL([.68, .70, .76], a, .3), tierra: mixL(b, [.45, .44, .46], .4), kc: [2.7, 2.6, 2.45], osc: lum < .5, bloom: .12 }); this.sitio3(this.gi * .22); this.si.y0 = 0;
    const se = this.ar = this.o('se', () => R.pick(Object.keys(SECCI))), ta = R.pick(Object.keys(TALLE)), re = R.pick(Object.keys(REMATE)), pl = this.to = this.o('pl', () => R.pick(Object.keys(PLANTA))), k = R.pick([1, -1]) * R.pick([.7, 1.0, 1.3]), h = 1.68, fr = R.pick([.14, .21, .28]), hr = re === 'llano' ? .28 : R.pick([.56, .70, .84]), zc = .06, id = this.idb = [se, ta, re, pl, k, fr, hr].join('_'), m = this.mb = Rosca.bloque(id, { se, ta, re, pl, h, hr, r: .74, k, fr, zc }), per = SECCI[se][1]; this.h = h;
    this.y1 = m.L; this.rh = 1.1; this.dn = { per, k }; this.PR = PRECIS; this.su = YPIE; this.te = YPIE + h; this.W = 0; this.Wp = R.pick([1, -1]) * .9; this.gm = Math.min(45, per / 2); this.fi0 = 0; this.fiv = 0; this.fa = k => (1 - PRECIS[k] / 100) * this.gm * PI / 180 * 2; this.lr = [.03, .16]; this.cola = 4.6; const s1 = this.gi; this.vuelta = s => s < 1.7 ? 0 : s1 * (.10 + 1.9 * Math.sin(PI * clamp((s - 1.7) / 2.8)) ** 2);
    /* al fallar no pasa de cierta hondura, aunque la forma lo dejara: cada vez entra un poco más */
    this.pt = [{ f: m.f0, L: { me: m.A }, G: [m.f0, 1.12, h, 1.12] }, { f: m.fp, L: { me: m.P }, G: [m.fp, .84, m.L, .84] }]; const HO = [.10, .22, .36, .55, .80]; this.hondo = n => n > 4 ? m.f0 : (x, y, z) => Math.min(m.f0(x, y, z), Math.max(m.bl(x, y, z), y - h + HO[n]));
    this.fz3 = this.ensaya(); this.endT = this.fz3.T / this.v; this.fadeT = .001; this.TT = []; this.listo = true;
  }
  /* la tapa se arrima rozando y se cierra con un toque hondo */
  roce(s) { return s > .95 && s < 1.40 ? .55 * Math.sin(PI * (s - .95) / .45) : 0; }
  toques(G) { const o = super.toques(G), f = o.find(q => q[2]); return f ? [...o, [f[0] + 1.42, 0, 1]] : o; }
  /* la tapa: baja por delante y se cierra contra el bloque. Devuelve [altura, separación] o nada */
  tapa(s) { if (s < .25) return null; const su = k => k * k * k * (k * (k * 6 - 15) + 10); return [2.9 * (1 - su(clamp((s - .25) / .85))), .95 * (1 - su(clamp((s - .85) / .60)))]; }
  render(g) {
    const t3 = Tres.de(g), t = this.td(g), E = this.fz3, P = this.P, m = this.mb, u0 = clamp(t * this.v, 0, E.T), OR = hex(METAL3.oro), met = matR('metal'), cil = cil3(t3), su = k => k * k * (3 - 2 * k), UL = E.in4.length - 1, [, ge, pl] = E.in4[UL], n = this.toma(u0), [t0, gp] = E.in4[n]; this.cam(g);
    const k = su(clamp((u0 - pl - .9) / 1.3)), alt = E.alto + .1, D = lerp(Math.max(12.0, alt * 2.5), Math.max(11.2, E.fin * 4.0), k), cy = lerp(alt * .47, E.fin * .50, k), el = lerp(.36, .40, k), pie = hex(P[4]), mp = P[5] === 'madera' ? matR('madera') : { mat: 'plastico', r: .20 }, ma = (q, i) => t3.malla('bq' + q + i + this.idb, () => m[q][i]), cb = P[2].map(hex), cp = P[3].map(hex), o = [3.1, 9.7, 5.3];
    Revelado.foto(t3, g, (t3, d) => {
      const u = Math.max(t0, u0 - d * this.v), a = this.gi * ((n === UL ? lerp(.30, .46, k) : .30) - .014 * (u - t0)); t3.empieza({ ...this.F0, ojo: [Math.sin(a) * Math.cos(el) * D, cy + Math.sin(el) * D, Math.cos(a) * Math.cos(el) * D], centro: [0, cy, 0], campo: 27, R: 4.2, C: [0, 2.0, 0], luz: [-this.gi * .75, 1.25, .85], ao: .95, blando: 1.2, banda: .5 }); this.lugar3(t3, u / this.v);
      const [x, y, z, a1, a2, a3, a4, b] = this.lee3(E.M, u), l = 1 / Math.hypot(a1, a2, a3, a4), q = [a1 * l, a2 * l, a3 * l, a4 * l], qb = qEje(0, 1, 0, b);
      t3.pon(cil, [{ y: .17, s: [1.50, .17, 1.50], q: qb, c: pie, o: [3, 1, 2] }, { y: .38, s: [1.37, .06, 1.37], q: qb, c: pie, o: [7, 1, 2] }], mp); t3.pon(t3.malla('toroT', () => toro3(1.405, .042)), [{ y: .335, c: OR }], met);
      const ta = n === UL ? this.tapa(u - pl) : null; for (const i of [0, 1]) { const oo = [o[0] + i * 4, o[1] + i, o[2]]; t3.pon(ma('A', i), [{ y: YPIE, q: qb, c: cb[i], o: oo }], matR(P[5])); if (ta) t3.pon(ma('D', i), [{ x: Math.sin(b) * ta[1], y: YPIE + ta[0], z: Math.cos(b) * ta[1], q: qb, c: cb[i], o: oo }], matR(P[5])); t3.pon(ma('P', i), [{ x, y, z, q, c: cp[i], o: [o[1] + i * 3, o[2], o[0]] }], matR(P[6])); }
    }, { foco: D - .8, ap: .010, mx: .007, velo: [.80, .88] });
    const cae = u0 >= gp, pc = cae ? PRECIS[n] : clamp(Math.floor(PRECIS[n] - Math.abs(this.Wp) * (gp - u0) / (this.gm * PI / 90) * 100), 0, 99), col = !cae ? [1, .72, .20] : n === UL ? [.18, .80, .44] : [.94, .25, .27]; this.barra(g, pc + '%', 1 + (cae ? .14 * Math.exp(-(u0 - gp) * 8) : 0), Math.max(.06, pc / 100), col, 0);
  }
};
