/* sound.js: música generada por los propios golpes.
   Score decide qué suena (con semilla, igual en cada repetición) y emite eventos;
   Player los toca en directo o los pasa a un vídeo. Con canción, las notas salen de songs.js; el sonido siempre se genera aquí. */
'use strict';

const SR = 44100;

/* ---------- instrumentos: suma de resonadores que se apagan ---------- */
const INSTR = [
  { n: 'marimba', p: [[1, 1, 1.0], [3.93, .28, .2], [9.2, .07, .06]], at: .0015, nz: .10 },
  { n: 'kalimba', p: [[1, 1, 1.5], [2, .10, .8], [5.42, .16, .22], [6.8, .05, .12]], at: .001, nz: .14 },
  { n: 'cajita', p: [[1, .9, 2.0], [2, .28, 1.2], [3.01, .16, .8], [4.07, .11, .5], [6.8, .07, .25]], at: .001, nz: .04 },
  { n: 'cristal', p: [[1, .9, 2.4], [2.76, .30, 1.3], [5.4, .14, .7], [8.93, .06, .3]], at: .004, nz: .02 },
  { n: 'piano', p: [[1, 1, 1.9], [2.001, .52, 1.4], [3.004, .28, 1.0], [4.01, .17, .75], [5.02, .10, .55], [6.03, .06, .4], [7.05, .04, .3]], at: .003, nz: .07 },
  { n: 'handpan', p: [[1, 1, 2.0], [2, .55, 1.5], [3, .30, 1.0], [4.2, .07, .3], [5.9, .04, .2]], at: .004, nz: .05 },
  { n: 'arpa', p: [[1, 1, 1.6], [2, .62, 1.1], [3, .40, .7], [4, .24, .5], [5, .15, .35], [6, .10, .25], [8, .05, .15]], at: .0008, nz: .08 },
];
const BASES = [40, 46, 52, 58, 64, 70, 76, 82, 88, 94];

function synth(ins, midi) {
  const f = 440 * Math.pow(2, (midi - 69) / 12), k = Math.pow(261 / f, .45), dur = clamp(2.1 * k, .5, 2.8), n = dur * SR | 0, o = new Float32Array(n);
  let sum = 0;
  for (const [r, a, d] of ins.p) {
    const w = TAU * f * r / SR; if (w > 2.8) continue; sum += a;
    const g = Math.exp(-6.2 / (d * k * SR)), c = 2 * g * Math.cos(w), g2 = g * g; let y1 = 0, y0 = a * Math.sin(w) * g;
    for (let i = 0; i < n; i++) { o[i] += y0; const y = c * y0 - g2 * y1; y1 = y0; y0 = y; }
  }
  let s = 1234567, lp = 0; const at = Math.max(1, ins.at * SR), nn = .018 * SR;
  for (let i = 0; i < n; i++) {
    let v = o[i] / sum;
    if (i < nn) { s = (Math.imul(s, 1103515245) + 12345) | 0; lp += ((s >>> 16 & 32767) / 16384 - 1 - lp) * .45; v += lp * ins.nz * (1 - i / nn) * (1 - i / nn); }
    o[i] = v * Math.min(1, i / at) * Math.min(1, (n - i) / 900);
  }
  return o;
}
function noise(n, seed) { const r = new RNG(seed), o = new Float32Array(n); for (let i = 0; i < n; i++) o[i] = r.n() * 2 - 1; return o; }
const FXS = {
  shatter(v) {
    const r = new RNG(90 + v), n = .95 * SR | 0, o = new Float32Array(n);
    for (let k = 0; k < 34; k++) { const w = TAU * r.r(1700, 9500) / SR, g = Math.exp(-6 / (r.r(.05, .55) * SR)), st = r.n() * r.n() * .09 * SR | 0, a = r.r(.3, 1); let y1 = 0, y0 = a * Math.sin(w); const c = 2 * g * Math.cos(w); for (let i = st; i < n; i++) { o[i] += y0 * .075; const y = c * y0 - g * g * y1; y1 = y0; y0 = y; } }
    const z = noise(.07 * SR | 0, 3 + v); let p = 0; for (let i = 0; i < z.length; i++) { const q = z[i]; o[i] += (q - p) * .22 * Math.pow(1 - i / z.length, 3); p = q; } return o;
  },
  boom() { const n = 1.9 * SR | 0, o = new Float32Array(n), z = noise(n, 5); let ph = 0, lp = 0; for (let i = 0; i < n; i++) { const t = i / SR; ph += TAU * (36 + 95 * Math.exp(-t * 11)) / SR; lp += (z[i] - lp) * .035; o[i] = Math.tanh((Math.sin(ph) * 1.5 + lp * 2.6 * Math.exp(-t * 9)) * Math.exp(-t * 2.7)) * .85 * Math.min(1, (n - i) / 2000); } return o; },
  thud() { const n = .32 * SR | 0, o = new Float32Array(n); let ph = 0; for (let i = 0; i < n; i++) { const t = i / SR; ph += TAU * (58 + 90 * Math.exp(-t * 38)) / SR; o[i] = Math.sin(ph) * Math.exp(-t * 15) * Math.min(1, i / 40) * .9; } return o; },
  pop(v) { const n = .11 * SR | 0, o = new Float32Array(n); let ph = 0; for (let i = 0; i < n; i++) { const t = i / SR; ph += TAU * (420 + v * 90 + 900 * (1 - Math.exp(-t * 55))) / SR; o[i] = Math.sin(ph) * Math.exp(-t * 42) * Math.min(1, i / 30) * .8; } return o; },
  bloop(v) { const n = .24 * SR | 0, o = new Float32Array(n); let ph = 0; for (let i = 0; i < n; i++) { const t = i / SR; ph += TAU * (230 + v * 40 + 620 * t / .24 * t / .24 * 2.2) / SR; o[i] = Math.sin(ph) * Math.exp(-t * 15) * Math.min(1, i / 90) * .7; } return o; },
  tick(v) { const n = .035 * SR | 0, o = noise(n, 20 + v); let p = 0; for (let i = 0; i < n; i++) { const q = o[i]; o[i] = (q - p * .6) * Math.exp(-i / SR * 230) * .5 + Math.sin(i / SR * TAU * (1900 + v * 260)) * Math.exp(-i / SR * 160) * .35; p = q; } return o; },
  whoosh() { const n = 1.1 * SR | 0, z = noise(n, 8), o = new Float32Array(n); let l = 0, b = 0; for (let i = 0; i < n; i++) { const t = i / n, f = .02 + .20 * Math.sin(PI * t) ** 2; l += f * b; const h = z[i] - l - .7 * b; b += f * h; o[i] = b * Math.sin(PI * t) ** 2 * .55; } return o; },
  riser() { const n = 1.7 * SR | 0, z = noise(n, 9), o = new Float32Array(n); let l = 0, b = 0, ph = 0; for (let i = 0; i < n; i++) { const t = i / n, f = .02 + .32 * t * t; l += f * b; const h = z[i] - l - .5 * b; b += f * h; ph += TAU * (110 + 440 * t * t) / SR; o[i] = (b * .32 + Math.sin(ph) * .16) * t * t * Math.min(1, (n - i) / 300); } return o; },
  snap() { const n = .4 * SR | 0, z = noise(n, 11), o = new Float32Array(n); let ph = 0, p = 0; for (let i = 0; i < n; i++) { const t = i / SR; ph += TAU * (70 + 700 * Math.exp(-t * 50)) / SR; o[i] = ((z[i] - p) * .7 * Math.exp(-t * 60) + Math.sin(ph) * .8 * Math.exp(-t * 14)); p = z[i]; } return o; },
  /* golpes de las luchas */
  punch(v) { const n = .3 * SR | 0, z = noise(n, 60 + v), o = new Float32Array(n); let ph = 0, l = 0; for (let i = 0; i < n; i++) { const t = i / SR; ph += TAU * (62 + (150 + v * 25) * Math.exp(-t * 34)) / SR; l += (z[i] - l) * .28; o[i] = Math.tanh(Math.sin(ph) * 1.7 * Math.exp(-t * 15) + l * 2.4 * Math.exp(-t * 55)) * .85 * Math.min(1, i / 12) * Math.min(1, (n - i) / 400); } return o; },
  clang(v) { const n = .5 * SR | 0, o = new Float32Array(n), z = noise(n, 70 + v); for (const [f, a, d] of [[1240, .5, 11], [2093, .42, 14], [3170, .3, 19], [4480, .2, 26], [6120, .12, 34]]) { const w = TAU * f * (1 + v * .07) / SR; for (let i = 0; i < n; i++) o[i] += Math.sin(w * i) * a * Math.exp(-i / SR * d); } for (let i = 0; i < n; i++) o[i] = (o[i] * .42 + z[i] * .35 * Math.exp(-i / SR * 190)) * Math.min(1, i / 8) * Math.min(1, (n - i) / 400); return o; },
  twang() { const n = .24 * SR | 0, z = noise(n, 80), o = new Float32Array(n); let ph = 0, l = 0; for (let i = 0; i < n; i++) { const t = i / SR; ph += TAU * (330 - 190 * Math.min(1, t * 7)) / SR; l += (z[i] - l) * .5; o[i] = (Math.sin(ph) + .4 * Math.sin(ph * 2.01)) * .42 * Math.exp(-t * 26) + l * .5 * Math.exp(-t * 19) * Math.min(1, t * 60); } return o; },
  zap(v) { const n = .38 * SR | 0, z = noise(n, 85 + v), o = new Float32Array(n); let ph = 0; for (let i = 0; i < n; i++) { const t = i / SR; ph += TAU * (150 + 1700 * Math.exp(-t * 13)) / SR; o[i] = Math.tanh((Math.sin(ph + 2.4 * Math.sin(ph * .5)) + z[i] * .4 * (Math.sin(t * 420) > 0 ? 1 : .2)) * 1.4) * .5 * Math.exp(-t * 9) * Math.min(1, i / 20) * Math.min(1, (n - i) / 500); } return o; },
  blast(v) { const n = .85 * SR | 0, z = noise(n, 90 + v), o = new Float32Array(n); let l = 0, ph = 0; for (let i = 0; i < n; i++) { const t = i / SR; l += (z[i] - l) * (.04 + .5 * Math.exp(-t * 13)); ph += TAU * (44 + 90 * Math.exp(-t * 17)) / SR; o[i] = Math.tanh((l * 2.6 + Math.sin(ph) * 1.1) * Math.exp(-t * 5.2)) * .85 * Math.min(1, i / 16) * Math.min(1, (n - i) / 900); } return o; },
  shot() { const n = .34 * SR | 0, z = noise(n, 95), o = new Float32Array(n); let l = 0, ph = 0; for (let i = 0; i < n; i++) { const t = i / SR; l += (z[i] - l) * (.12 + .7 * Math.exp(-t * 40)); ph += TAU * (70 + 160 * Math.exp(-t * 45)) / SR; o[i] = Math.tanh(l * 2.8 * Math.exp(-t * 17) + Math.sin(ph) * Math.exp(-t * 20)) * .8 * Math.min(1, i / 8) * Math.min(1, (n - i) / 400); } return o; },
  carga() { const n = .62 * SR | 0, o = new Float32Array(n); let ph = 0; for (let i = 0; i < n; i++) { const t = i / n; ph += TAU * (180 + 620 * t * t) / SR; o[i] = (Math.sin(ph) + .3 * Math.sin(ph * 3)) * .4 * Math.sin(PI * Math.min(1, t * 1.04)) * (.6 + .4 * Math.sin(t * 90)); } return o; },
};
/* ---------- sonidos del apartado Relax: grabados «de cerca», en estéreo, blandos, sin golpes secos ni agudos que pinchen ---------- */
const ASMR = (() => {
  const st = d => [new Float32Array(d * SR | 0), new Float32Array(d * SR | 0)];
  /* filtro de segundo orden: 'l' deja los graves, 'h' los agudos, 'b' una banda; f puede cambiar con el tiempo */
  const fil = (x, k, f, q = .7) => { let a = 0, b = 0, c = 0, d = 0, B0, B1, B2, A1, A2; const n = x.length, fn = typeof f === 'function'; for (let i = 0; i < n; i++) { if (!(i & 31) && (fn || !i)) { const w = TAU * Math.min(18000, fn ? f(i / n) : f) / SR, s = Math.sin(w) / (2 * q), o = Math.cos(w), z = 1 + s; if (k === 'l') { B0 = B2 = (1 - o) / 2 / z; B1 = (1 - o) / z; } else if (k === 'h') { B0 = B2 = (1 + o) / 2 / z; B1 = -(1 + o) / z; } else { B0 = s / z; B1 = 0; B2 = -s / z; } A1 = -2 * o / z; A2 = (1 - s) / z; } const v = x[i], y = B0 * v + B1 * a + B2 * b - A1 * c - A2 * d; b = a; a = v; d = c; c = y; x[i] = y; } return x; };
  /* fondo de ruido suave en cada oído; e(u): forma en el tiempo */
  const aire = (o, r, a, e, fs) => { for (const x of o) { const z = noise(x.length, r.i(1, 1e6)); for (const f of fs) fil(z, ...f); for (let i = 0; i < x.length; i++) x[i] += z[i] * a * e(i / x.length); } };
  /* granitos: cada uno es una vibración muy corta en un sitio distinto entre los dos oídos */
  const granos = (o, r, n, e, f0, f1, d0, d1, a) => { const N = o[0].length; for (let k = 0; k < n; k++) { let u, g = 0; do { u = r.n(); } while (r.n() > e(u) && g++ < 40); const s = u * N * .97 | 0, f = f0 * Math.pow(f1 / f0, r.n()), d = r.r(d0, d1) * SR, w = TAU * f / SR, m = a * Math.pow(r.n(), 2.6) * (.3 + .7 * e(u)), p = r.n(), L = Math.sqrt(1 - p) * m, R = Math.sqrt(p) * m, M = Math.min(N - s, d * 6 | 0), at = Math.max(6, d * .25), ph = r.r(TAU); for (let i = 0; i < M; i++) { const v = Math.sin(w * i + ph) * Math.exp(-i / d) * Math.min(1, i / at); o[0][s + i] += v * L; o[1][s + i] += v * R; } } };
  /* burbuja: un tono que sube mientras se apaga */
  const burb = (o, r, t, f, d, a, up = .9) => { const s = t * SR | 0, p = r.n(), N = o[0].length, M = Math.min(N - s, d * 5 * SR | 0); let ph = 0; for (let i = 0; i < M; i++) { const q = i / SR; ph += TAU * f * (1 + up * q / d * .5) / SR; const v = Math.sin(ph) * Math.exp(-q / d) * Math.min(1, q / .004) * a; o[0][s + i] += v * Math.sqrt(1 - p); o[1][s + i] += v * Math.sqrt(p); } };
  /* cuerpo que vibra: parciales [relación, fuerza, segundos] con un leve batido entre los dos oídos */
  const tono = (o, f, P, at, t = 0) => { const s = t * SR | 0; P.forEach(([k, a, d], j) => o.forEach((x, c) => { const w = TAU * f * k * (1 + (c ? .0007 : -.0007) * (j + 1)) / SR; for (let i = s; i < x.length; i++) { const q = (i - s) / SR; x[i] += Math.sin(w * (i - s)) * a * Math.exp(-q / d) * (1 - Math.exp(-q / at)); } })); };
  const fin = (o, pico, sal = .05) => { let m = 1e-6; for (const x of o) { const n = x.length, k = sal * SR; for (let i = 0; i < n; i++) { x[i] *= Math.min(1, (n - i) / k, i / 24); m = Math.max(m, Math.abs(x[i])); } } for (const x of o) for (let i = 0; i < x.length; i++) x[i] = Math.tanh(x[i] / m * 1.25) / .848 * pico; return o; };
  const nivel = (o, rms) => { let s = 0; for (const x of o) for (const v of x) s += v * v; const k = rms / Math.sqrt(s / o[0].length / 2 + 1e-12); for (const x of o) for (let i = 0; i < x.length; i++) x[i] = Math.tanh(x[i] * k); return o; };
  const bom = u => Math.sin(PI * clamp(u)), cama = u => Math.sqrt(Math.max(0, .5 - .5 * Math.cos(TAU * u))), tramo = u => Math.sin(PI / 2 * clamp(Math.min(u, 1 - u) * 6));
  return {
    /* el cuchillo entra en la arena: crujido fino y continuo, y se posa en la tabla */
    arena(v) { const r = new RNG(300 + v), o = st(1.05), e = u => Math.pow(bom(Math.pow(clamp(u / .86), .75)), .8); aire(o, r, .55, e, [['h', 260], ['l', u => 1300 + 900 * bom(u), .6], ['l', 3200]]); granos(o, r, 1500, e, 650, 3600, .0012, .0045, .50); granos(o, r, 160, e, 280, 700, .004, .010, .5); tono(o, 118, [[1, .30, .05], [1.9, .10, .03]], .006, .80); return fin(o, .80, .08); },
    /* la arena se desmorona: golpecitos blandos y un siseo que se va */
    derrumbe(v) { const r = new RNG(310 + v), o = st(2.3), e = u => Math.min(1, u * 9) * Math.pow(1 - clamp(u), 1.5); aire(o, r, .5, e, [['h', 200], ['l', u => 2000 - 1100 * u]]); granos(o, r, 1900, e, 500, 3000, .0014, .005, .45); granos(o, r, 110, e, 130, 330, .012, .028, .75); return fin(o, .80, .3); },
    /* bloque que pasa despacio por la reja (cama: se encadena sin costuras, casi siempre una sola toma sonando) */
    roce(v) { const r = new RNG(320 + v), o = st(2.4); aire(o, r, .8, u => tramo(u) * (.8 + .2 * Math.sin(u * 40 + v)), [['h', 220], ['l', 1500], ['l', 2600]]); granos(o, r, 1200, tramo, 500, 2300, .002, .006, .5); return nivel(o, .085); },
    /* guillotina: «shhk» blandito */
    rebana(v) { const r = new RNG(330 + v), o = st(.42), e = u => clamp(u / .16) * Math.pow(1 - u, 2.4); aire(o, r, .9, e, [['h', 420], ['l', u => 3400 - 2300 * u, .8], ['l', 4200]]); granos(o, r, 160, e, 900, 3000, .0015, .004, .5); tono(o, 176 + v * 9, [[1, .34, .045], [2.4, .12, .025]], .004, .07); return fin(o, .72); },
    /* cubito de arena que cae sobre arena, blando; y muchos a la vez, como un reguero (cama) */
    pof(v) { const r = new RNG(340 + v), o = st(.26), e = u => Math.min(1, u * 14) * Math.exp(-u * 8); aire(o, r, .7, e, [['h', 160], ['l', 1500], ['l', 2200]]); granos(o, r, 70, e, 380, 1500, .003, .008, .4); tono(o, 92 + v * 4, [[1, .22, .03]], .006); return fin(o, .5, .1); },
    reguero(v) { const r = new RNG(350 + v), o = st(2.4); aire(o, r, .35, tramo, [['h', 200], ['l', 1500], ['l', 2600]]); granos(o, r, 390, tramo, 320, 1500, .004, .012, .8); granos(o, r, 480, tramo, 1200, 3200, .001, .003, .25); return nivel(o, .075); },
    /* aro de metal: cuenco golpeado con un mazo de fieltro */
    metal(v) { const r = new RNG(350 + v), o = st(3.2), f = 392; tono(o, f, [[1, .62, 1.05], [2.003, .20, .75], [2.76, .24, .55], [5.4, .05, .16]], .005); tono(o, 98, [[1, .30, .10]], .006); aire(o, r, .05, u => Math.exp(-u * 60), [['l', 1800]]); return fin(o, .78, .6); },
    /* metal ya blando: golpe acolchado con un resto de brillo */
    goma(v) { const r = new RNG(360 + v), o = st(1.1); tono(o, 104, [[1, .8, .12], [2.1, .24, .07]], .007); tono(o, 392, [[1, .13, .30], [2.76, .04, .14]], .012); aire(o, r, .14, u => Math.exp(-u * 26), [['l', 900]]); return fin(o, .78, .2); },
    /* cae algo espeso: masa húmeda y burbujas lentas */
    gel(v) { const r = new RNG(370 + v), o = st(1.3); let t = .01; tono(o, 86, [[1, .75, .11], [1.9, .2, .06]], .010); aire(o, r, .55, u => clamp(u / .04) * Math.exp(-u * 9), [['l', u => 1500 * Math.exp(-u * 4) + 260, 1.1]]); for (let i = 0; i < 9; i++) { t += r.r(.02, .13); burb(o, r, t, r.r(170, 430), r.r(.018, .045), .34 * (1 - i / 12), 1.4); } return fin(o, .78, .2); },
    /* pintura que gira (cama) */
    remueve(v) { const r = new RNG(380 + v), o = st(1.6); aire(o, r, 1, u => cama(u) * (.75 + .25 * Math.sin(u * TAU * 2 + v * 2)), [['h', 90], ['l', u => 620 + 260 * Math.sin(u * TAU + v), 1.2], ['l', 1500]]); for (let i = 0; i < 9; i++) { const t = r.r(.15, 1.3); burb(o, r, t, r.r(190, 520), r.r(.014, .035), .16 * cama(t / 1.6), 1.2); } return nivel(o, .095); },
    glop(v) { const r = new RNG(390 + v), o = st(.5); burb(o, r, .01, 150 + v * 34, .060, .6, 1.8); burb(o, r, .06 + .02 * v, 260 + v * 40, .032, .30, 1.6); aire(o, r, .22, u => bom(u) * (1 - u), [['l', 700]]); return fin(o, .66, .15); },
    /* agua a presión oída desde dentro de unos cascos: caudal parejo, sin chillido (cama) */
    chorro(v) { const r = new RNG(400 + v), o = st(1.6); aire(o, r, 1, cama, [['h', 240], ['l', 2300, .6], ['l', 4600]]); aire(o, r, .8, cama, [['b', 520, .8]]); for (let i = 0; i < 46; i++) { const t = r.r(.05, 1.5); burb(o, r, t, r.r(480, 1500), r.r(.004, .013), .13 * cama(t / 1.6), .8); } return nivel(o, .115); },
    /* seda: roce ligerísimo en oleadas */
    seda(v) { const r = new RNG(410 + v), o = st(1.5), a = r.r(6), e = u => Math.pow(bom(Math.pow(u, .7)), 1.4) * (.55 + .45 * Math.sin(u * 17 + a) * Math.sin(u * 7 + a * 2)); aire(o, r, .8, e, [['h', 700], ['l', u => 2100 + 1500 * bom(u), .6], ['l', 4600]]); aire(o, r, .7, u => bom(u) ** 2, [['l', 340]]); granos(o, r, 260, e, 1200, 3600, .001, .003, .22); return fin(o, .62, .3); },
    posa(v) { const r = new RNG(420 + v), o = st(.9); aire(o, r, 1, u => clamp(u / .10) * Math.exp(-u * 7), [['l', u => 900 * Math.exp(-u * 3) + 180]]); return fin(o, .60, .2); },
    /* gota de cristal afinada: la nota de las cuentas */
    perla() { const r = new RNG(430), o = st(2.6); tono(o, 392, [[1, .75, .62], [2.0, .13, .34], [3.01, .10, .16], [5.2, .03, .05]], .0028); aire(o, r, .03, u => Math.exp(-u * 90), [['l', 2400]]); return fin(o, .72, .5); },
    aire(v) { const r = new RNG(440 + v), o = st(.5); aire(o, r, 1, u => bom(Math.pow(u, .8)) ** 2, [['b', u => 380 + 620 * bom(u), .9], ['l', 2200]]); return fin(o, .55, .12); },
    /* golpe de la hoja en la madera, y bola de metal que bota sobre mármol */
    tabla(v) { const r = new RNG(450 + v), o = st(.32); tono(o, 190 + v * 8, [[1, .6, .05], [2.6, .2, .02]], .002); aire(o, r, .2, u => Math.exp(-u * 30), [['l', 2000]]); return fin(o, .8); },
    bola() { const o = st(1.2); [[0, .7], [.42, .35], [.70, .18], [.86, .08]].forEach(([t, a]) => tono(o, 620, [[1, a, .05], [2.7, a * .4, .03]], .0015, t)); return fin(o, .8, .3); },
    cuenco() { const o = st(4.6); tono(o, 196, [[1, .7, 1.7], [2.72, .26, 1.0], [5.1, .07, .4]], .012); tono(o, 98, [[1, .32, .5]], .014); return fin(o, .80, 1.2); },
  };
})();
Object.assign(FXS, ASMR);
/* igualan el volumen entre materiales: la arena es continua y suena más llena que un golpe suelto */
const FXV = { arena: 1.5, roce: 1.45, reguero: 1.4, rebana: 1.35, pof: 1.35, derrumbe: 1.2, tabla: 1.2, metal: 1.6, goma: 1.6, gel: 1.6, seda: 1.7, posa: 1.6, perla: 1.7, aire: 1.6, bola: 1.5, chorro: 1.35 };
const FXN = { punch: 3, clang: 3, zap: 2, blast: 2, shatter: 3, pop: 4, bloop: 3, tick: 3, arena: 5, tabla: 5, derrumbe: 2, roce: 5, rebana: 12, pof: 14, reguero: 4, metal: 1, goma: 2, gel: 3, remueve: 3, glop: 4, chorro: 3, seda: 4, posa: 2, perla: 1, aire: 3, bola: 1 };
/* Relax suena con grabaciones de verdad (dominio público, ver snd/LEEME.md) en un solo archivo: [segundo en que empieza, duración], contado desde
   el chasquido que lleva delante. Lo calculado en ASMR sólo hace de repuesto si el archivo no llega. */
const RELAX = { arena: [[0.2,1.3],[1.62,1.3],[3.04,1.3],[4.46,1.3],[5.88,1.3]], tabla: [[7.3,0.36],[7.78,0.36],[8.26,0.36],[8.74,0.36],[9.22,0.36]], derrumbe: [[9.7,2.6],[12.42,2.6]], roce: [[15.14,2.4],[17.66,2.4],[20.18,2.4],[22.7,2.4],[25.22,2.4]], rebana: [[27.74,0.62],[28.48,0.62],[29.22,0.62],[29.96,0.62],[30.7,0.62],[31.44,0.62],[32.18,0.62],[32.92,0.62],[33.66,0.62],[34.4,0.62],[35.14,0.62],[35.88,0.62]], pof: [[36.62,0.3],[37.04,0.3],[37.46,0.3],[37.88,0.3],[38.3,0.3],[38.72,0.3],[39.14,0.3],[39.56,0.3],[39.98,0.3],[40.4,0.3],[40.82,0.3],[41.24,0.3],[41.66,0.3],[42.08,0.3]], reguero: [[42.5,2.4],[45.02,2.4],[47.54,2.4],[50.06,2.4]], metal: [[52.58,2.2]], goma: [[54.9,0.75],[55.77,0.75]], gel: [[56.64,1.1],[57.86,1.1],[59.08,1.1]], remueve: [[60.3,1.8],[62.22,1.8],[64.14,1.8]], glop: [[66.06,0.6],[66.78,0.6],[67.5,0.6],[68.22,0.6]], chorro: [[68.94,1.8],[70.86,1.8],[72.78,1.8]], seda: [[74.7,1.6],[76.42,1.6],[78.14,1.6],[79.86,1.6]], posa: [[81.58,0.95],[82.65,0.95]], perla: [[83.72,2.6]], aire: [[86.44,0.6],[87.16,0.6],[87.88,0.6]], bola: [[88.6,1.2]] };

/* ---------- partitura ---------- */
const HARM = {
  M: { s: [0, 2, 4, 7, 9], c: { I: [0, 4, 7, 14], vi: [-3, 0, 4, 7], IV: [-7, 0, 5, 9], V: [-5, 2, 7, 11] }, p: [['I', 'vi', 'IV', 'V'], ['I', 'V', 'vi', 'IV'], ['vi', 'IV', 'I', 'V'], ['I', 'IV', 'vi', 'V']] },
  m: { s: [0, 3, 5, 7, 10], c: { i: [0, 3, 7, 14], VI: [-4, 0, 3, 7], III: [-9, 3, 7, 10], VII: [-2, 2, 5, 10] }, p: [['i', 'VI', 'III', 'VII'], ['i', 'VII', 'VI', 'VII'], ['VI', 'VII', 'i', 'III']] },
};
class Score {
  constructor(rng, sink, o = {}) {
    this.sink = sink; this.song = o.song || null; this.sk = 0; this.sT = -9; this.sR = 0; this.sH = -9; this.q = this.qf = null; this.fxT = -9; this.lgT = -9; this.finT = 0; this.libre = false; this.pitch0 = o.pitch || 0; this.noPad = o.pad === false; this.t = 0; this.e = 0; this.eT = 0; this.last = new Float32Array(128).fill(-9); this.lf = {}; this.k = 0; this.lvl = 0; this.padT = -9; this.chT = -9; this.ci = -1;
    this.ins = rng.i(0, INSTR.length - 1); if (o.ins != null) this.ins = o.ins; this.root = rng.i(45, 54) + (o.pitch || 0); const h = HARM[rng.chance(.6) ? 'M' : 'm']; this.sc = h.s; this.ch = rng.pick(h.p).map(n => h.c[n]); this.bar = rng.pick([2.4, 2.8, 3.2]);
    const m = []; let d = rng.pick([0, 2, 4]); for (let i = 0; i < 8; i++) { m.push(d); d = clamp(d + rng.pick([1, 1, -1, -1, 2, -2, 3, -2, 1]), -2, 9); }
    const a = m.slice(); a[6] = rng.pick([1, 2]); a[7] = 0; const u = rng.pick([2, 3]), b = m.map((x, i) => x + (i < 6 ? u : u - 1)); this.tune = [...m, ...a, ...b, ...a];
    this.sink({ t: 0, k: 'start', ins: this.ins });
  }
  chord() { return this.ch[Math.floor(this.t / this.bar) % this.ch.length]; }
  /* segundos que dura la nota i de la canción */
  dur(i) { const s = this.song; return clamp((s.d ? s.d[mod(i, s.length)] : 1) * (s.u || .17), .12, .5); }
  /* Un sonido por golpe. Las escenas piden notas y efectos cuando algo choca; aquí se apunta sólo el más fuerte de cada
     instante y suelta() decide al final del paso. Si los golpes llegan más seguidos de lo que se distingue, el que cae
     demasiado pronto espera unas centésimas: suena un pulso regular pegado a los golpes en vez de un amasijo. */
  out(m, v, pan) { if (this.asmr) return true; const q = this.q; if (!q) this.q = { t: this.t, m, v, p: pan }; else if (v > q.v) { q.m = m; q.v = v; q.p = pan; } return true; }
  suelta() {
    const t = this.t, q = this.q, f = this.qf; this.qf = null;
    if (q && q.t === t && t - this.sH > .03) { this.sR = this.sR * Math.exp((this.sH - t) / .6) + 1; this.sH = t; }
    const lleno = this.libre ? 0 : clamp((this.sR * Math.exp((this.sH - t) / .6) - 3) / 3), G = lerp(this.libre ? .1 : .11, .15, lleno);
    if (q && (t < this.finT || q.t - this.sT < .045)) this.q = null;      // mismo golpe que la nota anterior
    else if (q && t - this.sT >= G - 1e-6) {
      let m; if (this.song) m = clamp(this.song[this.sk++ % this.song.length] + this.pitch0, 38, 98); else { m = Math.round(q.m); while (m > 98) m -= 12; while (m < 38) m += 12; }
      this.q = null; this.sT = t; this.sink({ t, k: 'n', m, v: clamp(.38 + q.v * .52, .1, 1) * (1 - .2 * lleno), p: clamp(q.p, -1, 1) * .7, ins: this.ins });
    }
    if (f && t >= this.finT && t - this.fxT >= (f.n === 'shatter' ? .22 : .12)) {   // el cristal acompaña a la nota, flojo; los demás golpes sólo suenan si no hay nota
      const nota = t - this.sT < .09 || this.q; if (f.n === 'shatter' || !nota) { this.fxT = t; this.emite(f, nota ? .5 : .85); }
    }
  }
  emite(f, k) { this.sink({ t: this.t, k: 'f', n: f.n, v: f.v * k, p: clamp(f.p, -1, 1) * .7, r: f.r, i: Math.floor(this.t * 977) % (FXN[f.n] || 1) }); }
  /* nota según altura u (0 grave, 1 aguda), siempre dentro del acorde que suena */
  hit(u, v = .6, pan = 0) { const c = this.chord(), n = c.length * 3, i = Math.round(clamp(u) * (n - 1)); return this.out(this.root + 12 + c[i % c.length] + 12 * Math.floor(i / c.length), v, pan); }
  /* siguiente nota de la melodía */
  next(v = .7, pan = 0, up = 0) { const d = this.tune[this.k++ % this.tune.length] + up; return this.out(this.deg(d) + 24, v, pan); }
  deg(i) { const n = this.sc.length; return this.root + 12 * Math.floor(i / n) + this.sc[mod(i, n)]; }
  /* grado i de la escala, subiendo */
  step(i, v = .7, pan = 0) { return this.out(this.deg(i) + 12, v, pan); }
  /* asmr (todo el apartado Relax): silencio y sólo el ruido del material; d corta el sonido a la medida del gesto */
  fx(n, v = .6, pan = 0, r = 1, d = 0) {
    if (this.asmr && !ASMR[n]) return;
    if (ASMR[n]) { const u = this.ra || (this.ra = {}); if (this.t - (u[n] ?? -9) < (n === 'pof' ? .045 : .06)) return; u[n] = this.t; return this.sink({ t: this.t, k: 'f', n, v, p: clamp(pan, -1, 1) * .6, r, d, i: mod(Math.floor(this.t * 977), FXN[n] || 1) }); }
    const f = { n, v, p: pan, r }; if (n === 'boom' || n === 'snap') return this.emite(f, .8);
    if (n === 'riser' || n === 'whoosh') { if (this.t - this.lgT > 1) { this.lgT = this.t; this.emite(f, .6); } return; }
    if (!this.qf || (n === 'shatter') > (this.qf.n === 'shatter') || (n === this.qf.n && v > this.qf.v)) this.qf = f;
  }
  /* colchón de fondo: crece con la tensión de la escena */
  /* sonido continuo: tramos que se pisan, con el volumen v pegado a la velocidad de lo que se mueve; el paso en que nadie lo pide, se calla */
  cama(n, v, cada, pan = 0, r = 1) {
    if (!this.asmr) return; const c = this.cm || (this.cm = {}), q = c[n] || (c[n] = { l: 0, e: -9, p: 0 }), t = this.t, a = q.l === 0; q.s = t; v = Math.max(.001, v);
    if (a || (t - q.e > .025 && Math.abs(v - q.l) > .02)) { q.l = v; q.e = t; this.sink({ t, k: 'f', n, q: v }); }
    if (a || t >= q.p) { const d = !a ? 0 : cada > 1.5 ? .2 + mod(t * 613.7, 1) * 1.3 : .2; q.p = t + (cada > 1.5 ? (cada - d) / r : cada); this.sink({ t, k: 'f', n, c: 1, a: d, v: 1, p: clamp(pan, -1, 1) * .6, r, i: mod(Math.floor(t * 977), FXN[n] || 1) }); }
  }
  cierra() { for (const n in this.cm) { const q = this.cm[n]; if (q.l && q.s < this.t - 1e-6) { q.l = 0; this.sink({ t: this.t, k: 'f', n, q: 0 }); } } }
  pad(l) { if (this.asmr) return this.cierra(); this.suelta(); if (this.noPad || this.song) return; const i = Math.floor(this.t / this.bar); if (i !== this.ci || Math.abs(l - this.lvl) > .06 || this.t - this.padT > 1) { this.ci = i; this.lvl = l; this.padT = this.t; this.sink({ t: this.t, k: 'p', l, c: this.chord().map(x => x + this.root + 12) }); } }
  finale(v = 1) {
    if (this.asmr) return;
    if (this.fT === this.t) return; this.fT = this.t; this.q = this.qf = null; this.finT = this.t + .5;    // un solo acorde aunque se pida dos veces a la vez
    const s = this.song, mn = s ? (s.r === undefined ? 0 : s.m) : this.sc[1] === 3, c = s ? [0, mn ? 3 : 4, 7, 12] : this.ch[0], r = s ? 36 + mod((s.r ?? s[s.length - 1]) + this.pitch0, 12) : this.root; this.fx('boom', v, 0, 1); if (!this.noPad) this.sink({ t: this.t, k: 'p', l: 0, c: c.map(x => x + r + 12) });
    [0, 7, 12, 16 - (mn ? 1 : 0), 24].forEach((x, i) => this.sink({ t: this.t + i * .06, c: i, k: 'n', m: r + 12 + x, v: .62 * v, p: (i % 2 ? .4 : -.4), ins: this.ins }));
  }
}

/* ---------- reproductor ---------- */
class Player {
  constructor(ctx, dest, o = {}) {
    this.ctx = ctx; this.own = o.own || null; this.ownMode = o.ownMode || 'golpe'; this.pos = 0; this.pT = -9; const G = v => { const g = ctx.createGain(); g.gain.value = v; return g; };
    this.k = Player.chain(ctx, dest); this.out = this.k.out; this.bus = G(.9); this.bus.connect(this.k.inp); this.seco = G(.6); this.seco.connect(this.k.out);
    this.lp = ctx.createBiquadFilter(); this.lp.type = 'lowpass'; this.lp.frequency.value = 420; this.pg = G(0); this.lp.connect(this.pg); this.pg.connect(this.bus); this.os = []; this.live = new Set();
  }
  /* compresor, sala y limitador: uno solo por contexto, para que empezar una animación no cueste nada */
  static K = 1.6;                                        // ganancia con el volumen al máximo
  static chain(ctx, dest) {
    const M = Player._c || (Player._c = new WeakMap()); let k = M.get(ctx); if (k) return k; const G = v => { const g = ctx.createGain(); g.gain.value = v; return g; }, inp = G(1), send = G(.22), out = G(Player.K);
    const c = ctx.createDynamicsCompressor(); c.threshold.value = -16; c.ratio.value = 5; c.attack.value = .004; c.release.value = .16;
    const lim = ctx.createDynamicsCompressor(); lim.threshold.value = -2.5; lim.knee.value = 0; lim.ratio.value = 20; lim.attack.value = .001; lim.release.value = .08;
    const rv = ctx.createConvolver(); rv.buffer = Player.ir(ctx.sampleRate); inp.connect(c); inp.connect(send); send.connect(rv); rv.connect(c); c.connect(out); out.connect(lim); const sh = ctx.createWaveShaper(), cu = new Float32Array(1025); for (let i = 0; i < 1025; i++) { const x = i / 512 - 1, a = Math.abs(x) * 1.5; cu[i] = Math.sign(x) * (a < .8 ? a : .8 + .19 * Math.tanh((a - .8) / .19)); } const pre = G(1 / 1.5); sh.curve = cu; lim.connect(pre); pre.connect(sh); sh.connect(dest || ctx.destination); k = { inp, out, send, end: sh }; M.set(ctx, k); return k;
  }
  /* sala: tiene que ir a la misma frecuencia que el contexto (44,1 o 48 kHz según el aparato) */
  static irData(rate) { const n = 2.3 * rate | 0; return [0, 1].map(k => { const z = noise(n, 40 + k), o = new Float32Array(n); let l = 0; for (let i = 0; i < n; i++) { const t = i / n; l += (z[i] - l) * lerp(.75, .10, Math.sqrt(t)); o[i] = l * Math.pow(1 - t, 2.2) * Math.exp(-3.2 * t) * Math.min(1, i / 300) * .55; } return o; }); }
  static ir(rate, d) { const M = Player._ir || (Player._ir = {}); if (M[rate]) return M[rate]; d = d || Player.irData(rate); const b = new AudioBuffer({ length: d[0].length, sampleRate: rate, numberOfChannels: 2 }); b.copyToChannel(d[0], 0); b.copyToChannel(d[1], 1); return M[rate] = b; }
  static buf(key, make) { const m = Player._b || (Player._b = new Map()); let b = m.get(key); if (!b) { const q = make(), d = Array.isArray(q) ? q : [q]; b = new AudioBuffer({ length: d[0].length, sampleRate: SR, numberOfChannels: d.length }); d.forEach((x, i) => b.copyToChannel(x, i)); m.set(key, b); } return b; }
  static note(ins, m) { let i = 0; for (let k = 0; k < BASES.length; k++) if (Math.abs(BASES[k] - m) < Math.abs(BASES[i] - m)) i = k; return [Player.buf('n' + ins + '_' + i, () => synth(INSTR[ins], BASES[i])), Math.pow(2, (m - BASES[i]) / 12)]; }
  /* prepara todos los sonidos en otro hilo (js/warm.js); si no se puede, se calculan al usarlos */
  static warm(order) { try { const w = new Worker('js/warm.js?v=16'); w.onmessage = ({ data: [k, a, b, r] }) => { if (k === 'fin') w.terminate(); else if (k === 'ir') Player.ir(r, [a, b]); else Player.buf(k, () => b ? [a, b] : a); }; w.onerror = () => w.terminate(); w.postMessage(order); } catch (e) { } }
  /* grabaciones de Relax: se piden una vez y sustituyen a lo calculado */
  static graba() {
    return Player._g || (Player._g = (async () => {
      const a = await (await fetch('snd/relax.mp3?v=3')).arrayBuffer(), c = new OfflineAudioContext(2, 1, 48000), b = await new Promise((s, n) => { const p = c.decodeAudioData(a, s, n); if (p) p.catch(n); }), R = b.sampleRate, x = b.getChannelData(0); let m = 0, k = 0; for (let i = 0; i < .27 * R; i++) if (Math.abs(x[i]) > m) { m = Math.abs(x[i]); k = i; }
      const M = Player._b || (Player._b = new Map()); for (const n in RELAX) RELAX[n].forEach(([t, d], i) => { const s = k + t * R | 0, l = d * R | 0, o = new AudioBuffer({ length: l, sampleRate: R, numberOfChannels: 2 }); for (let c = 0; c < 2; c++) o.copyToChannel(b.getChannelData(Math.min(c, b.numberOfChannels - 1)).subarray(s, s + l), c); M.set('f' + n + i, o); });
      return true;
    })().catch(e => { console.warn('grabaciones', e); Player._g = null; return false; }));
  }
  play(b, when, rate, vol, pan, bus = this.bus, desde = 0) {
    const c = this.ctx, s = c.createBufferSource(), g = c.createGain(); s.buffer = b; s.playbackRate.value = rate; g.gain.value = vol; s.connect(g);
    if (pan && c.createStereoPanner) { const p = c.createStereoPanner(); p.pan.value = pan; g.connect(p); p.connect(bus); } else g.connect(bus);
    s.start(when, desde); this.live.add(s); s.onended = () => { this.live.delete(s); g.disconnect(); }; g._s = s; return g;
  }
  /* como el pedal del piano: al sonar una nota, la anterior se va y las de antes se apagan. Las de un acorde (c) se dejan */
  apaga(g, when, c) { const l = this.nn || (this.nn = []); if (!c) { l.forEach((x, i) => x.gain.setTargetAtTime(0, when + .01, i === l.length - 1 ? .22 : .09)); this.nn = l.slice(-1); } this.nn.push(g); }
  ev(e, when) {
    if (e.k === 'b') return this.beat(e, when); if (e.k === 'n' && this.own) return this.mine(e, when);
    if (e.k === 'n') { const [b, r] = Player.note(e.ins, e.m); this.apaga(this.play(b, when, r, e.v * .5 * (e.m < 55 ? 1.15 : e.m > 80 ? .75 : 1), e.p), when, e.c); }
    else if (e.k === 'f' && ASMR[e.n]) {      // de cerca: sin sala ni compresor; suave, para que el limitador no llegue a tocarlo
      const M = this.cm || (this.cm = {}); if ((e.c || e.q != null) && !M[e.n]) { M[e.n] = this.ctx.createGain(); M[e.n].gain.value = 0; M[e.n].connect(this.seco); }
      if (e.q != null) return M[e.n].gain.setTargetAtTime(e.q, when, e.q ? .03 : .05);
      const v = e.v * .8 * (FXV[e.n] || 1), g = this.play(Player.buf('f' + e.n + e.i, () => FXS[e.n](e.i)), when, e.r, v, e.p, e.c ? M[e.n] : this.seco, e.a || 0); if (e.c) { const m = M[e.n]; if (e.a && m._u) for (const q of m._u) { q.gain.setTargetAtTime(0, when, .02); try { q._s.stop(when + .16); } catch (x) { } } m._u = e.a ? [g] : [...(m._u || []).slice(-1), g]; }
      if (e.d) { g.gain.setValueAtTime(v * .5, when); g.gain.linearRampToValueAtTime(v, when + e.d * .4); g.gain.linearRampToValueAtTime(v * .6, when + e.d); g.gain.linearRampToValueAtTime(0, when + e.d + .07); }      // empieza y acaba con el gesto
    }
    else if (e.k === 'f') { this.play(Player.buf('f' + e.n + e.i, () => FXS[e.n](e.i)), when, e.r, e.v * .62, e.p); }
    else if (e.k === 'p') this.pad(e, when);
  }
  mine(e, t) {
    const c = this.ctx, b = this.own, s = c.createBufferSource(), g = c.createGain(); s.buffer = b; s.connect(g); g.connect(this.bus); const v = .35 + e.v * .55;
    if (this.ownMode === 'trozos') { const gap = clamp(t - this.pT, .07, .34); if (this.pT > 0) this.pos = (this.pos + gap) % b.duration; this.pT = t; const d = .36; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .012); g.gain.setValueAtTime(v, t + d - .09); g.gain.linearRampToValueAtTime(0, t + d); s.start(t, this.pos, d + .02); if (this.lastG) { this.lastG.gain.cancelScheduledValues(t); this.lastG.gain.setTargetAtTime(0, t, .012); } this.lastG = g; }
    else { if (t - this.pT < .045) return; this.pT = t; s.playbackRate.value = Math.pow(2, clamp(e.m - 66, -14, 14) / 24); g.gain.value = v; s.start(t, 0, Math.min(b.duration, 1.6)); }
    this.live.add(s); s.onended = () => { this.live.delete(s); g.disconnect(); };
  }
  pad(e, t) {
    const c = this.ctx;
    if (!this.os.length) { if (e.l <= 0) return; for (let i = 0; i < 4; i++) for (const d of [-5, 6]) { const o = c.createOscillator(), g = c.createGain(); o.type = i ? 'sawtooth' : 'triangle'; o.detune.value = d; g.gain.value = i ? .13 : .30; o.frequency.value = 440 * Math.pow(2, (e.c[i] - 12 * (i === 0) - 69) / 12); o.connect(g); g.connect(this.lp); o.start(t); o._i = i; this.os.push(o); } }
    for (const o of this.os) o.frequency.setTargetAtTime(440 * Math.pow(2, (e.c[o._i] - 12 * (o._i === 0) - 69) / 12), t, .09);
    this.pg.gain.setTargetAtTime(e.l * .13, t, e.l > 0 ? .5 : .25); this.lp.frequency.setTargetAtTime(260 + 1500 * e.l * e.l, t, .5);
  }
  stop(t = this.ctx.currentTime, fade = .25) { this.bus.gain.setTargetAtTime(0, t, fade / 3); this.seco.gain.setTargetAtTime(0, t, fade / 3); if (this.mb) this.mb.gain.setTargetAtTime(0, t, fade / 3); const os = this.os, lv = [...this.live]; this.os = []; for (const o of os) o.stop(t + fade * 2); for (const s of lv) try { s.stop(t + fade * 2); } catch (e) { } setTimeout(() => { try { this.bus.disconnect(); this.seco.disconnect(); if (this.mb) { this.mb.disconnect(); this.du.disconnect(); } } catch (e) { } }, fade * 4000); }
}
