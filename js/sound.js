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
  /* cuerpo que vibra: parciales [relación, fuerza, segundos] con un leve batido entre los dos oídos */
  const tono = (o, f, P, at, t = 0) => { const s = t * SR | 0; P.forEach(([k, a, d], j) => o.forEach((x, c) => { const w = TAU * f * k * (1 + (c ? .0007 : -.0007) * (j + 1)) / SR; for (let i = s; i < x.length; i++) { const q = (i - s) / SR; x[i] += Math.sin(w * (i - s)) * a * Math.exp(-q / d) * (1 - Math.exp(-q / at)); } })); };
  const fin = (o, pico, sal = .05) => { let m = 1e-6; for (const x of o) { const n = x.length, k = sal * SR; for (let i = 0; i < n; i++) { x[i] *= Math.min(1, (n - i) / k, i / 24); m = Math.max(m, Math.abs(x[i])); } } for (const x of o) for (let i = 0; i < x.length; i++) x[i] = Math.tanh(x[i] / m * 1.25) / .848 * pico; return o; };
  const nivel = (o, rms) => { let s = 0; for (const x of o) for (const v of x) s += v * v; const k = rms / Math.sqrt(s / o[0].length / 2 + 1e-12); for (const x of o) for (let i = 0; i < x.length; i++) x[i] = Math.tanh(x[i] * k); return o; };
  const bom = u => Math.sin(PI * clamp(u)), tramo = u => Math.sin(PI / 2 * clamp(Math.min(u, 1 - u) * 6));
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
    /* golpe de la hoja en la madera */
    tabla(v) { const r = new RNG(450 + v), o = st(.32); tono(o, 190 + v * 8, [[1, .6, .05], [2.6, .2, .02]], .002); aire(o, r, .2, u => Math.exp(-u * 30), [['l', 2000]]); return fin(o, .8); },
  };
})();
/* nieve (N), tiza (T) y los gestos nuevos: si faltara la grabación, el repuesto es el ruido de arena que más se le parece */
const REP = { mtok: 'pof', mtic: 'pof', mpon: 'pof', mroce: 'roce', dseda: 'roce', dpapel: 'roce', dcuero: 'roce', dgoma: 'roce', dcobre: 'roce', dmuelle: 'roce', dboing: 'roce', dmadera: 'roce', drompem: 'pof', dastilla: 'pof', dchoco: 'pof', dcristal: 'pof', dtrizas: 'pof', tecla: 'pof', manto: 'pof', teclas: 'reguero', granitos: 'reguero', velo: 'roce', gira: 'roce', losa: 'pof', losita: 'pof', posa: 'pof', roza: 'roce', desliza: 'roce', encaja: 'pof', goma: 'roce', estruja: 'roce', ploc: 'pof', plaf: 'pof', pluf: 'pof', chuf: 'pof', cruje: 'rebana', rueda: 'roce', rasca: 'roce', vierte: 'reguero' }; for (const n of ['arena', 'roce', 'rebana', 'pof', 'reguero', 'derrumbe', 'cruje']) for (const x of 'NT') REP[n + x] = REP[n] || n; for (const n in REP) ASMR[n] = ASMR[REP[n]];
Object.assign(FXS, ASMR);
/* igualan el volumen entre materiales: la arena es continua y suena más llena que un golpe suelto */
const FXV = { mtok: 1.05, mtic: 1.05, mpon: 1.05, mroce: .8, dseda: .62, dpapel: .5, dcuero: .55, dgoma: .55, dcobre: .5, dmuelle: .55, dboing: .6, dmadera: .55, drompem: .62, dastilla: .5, dchoco: .66, dcristal: .6, dtrizas: .5, tecla: .95, manto: .7, teclas: 1.35, granitos: 1.3, velo: .7, gira: 1.8, losa: 1.12, losita: 1.1, posa: 1.2, roza: 1.6, desliza: 2.3, encaja: 1.3, goma: 2, estruja: 2, ploc: 1.1, plaf: 1.5, pluf: 1.55, chuf: 1.75, arena: 1.3, roce: 1.3, reguero: 1.3, rebana: .92, rebanaN: 1.12, pof: .72, derrumbe: 1.15, tabla: .5, cruje: 1.1, rueda: .95, rasca: 1.2, vierte: 1.2 }; for (const n in REP) FXV[n] ||= FXV[n.slice(0, -1)];
const FXN = { punch: 3, clang: 3, zap: 2, blast: 2, shatter: 3, pop: 4, bloop: 3, tick: 3 };
/* Relax suena con grabaciones de verdad (dominio público, ver snd/LEEME.md) en un solo archivo: [segundo en que empieza, duración, momento fuerte],
   contado desde el chasquido que lleva delante. El momento fuerte es lo que se clava al corte que se ve. Lo calculado en ASMR sólo hace de repuesto si el archivo no llega. */
const RELAX = { arena: [[0.2,1.5,0.039],[1.82,1.5,0.082],[3.44,1.5,0.212],[5.06,1.5,0.061]], tabla: [[6.68,0.36,0.029],[7.16,0.36,0.04]], derrumbe: [[7.64,2.9,0.161],[10.66,2.9,0.196]], roce: [[13.68,5.0],[18.8,5.0],[23.92,5.0],[29.04,5.0]], rebana: [[34.16,0.66,0.103],[34.94,0.66,0.086],[35.72,0.66,0.091],[36.5,0.66,0.096],[37.28,0.66,0.103],[38.06,0.66,0.103],[38.84,0.66,0.088],[39.62,0.66,0.074],[40.4,0.66,0.11],[41.18,0.66,0.071],[41.96,0.66,0.041],[42.74,0.66,0.108],[43.52,0.66,0.109],[44.3,0.66,0.079]], pof: [[45.08,0.42,0.045],[45.62,0.42,0.052],[46.16,0.42,0.035],[46.7,0.42,0.031],[47.24,0.42,0.044],[47.78,0.42,0.041],[48.32,0.42,0.057],[48.86,0.42,0.03],[49.4,0.42,0.025],[49.94,0.42,0.046]], reguero: [[50.48,5.0],[55.6,5.0],[60.72,5.0]], cruje: [[65.84,0.72,0.088],[66.68,0.72,0.087],[67.52,0.72,0.104],[68.36,0.72,0.093],[69.2,0.72,0.117],[70.04,0.72,0.141]], rueda: [[70.88,5.0],[76.0,5.0]], rasca: [[81.12,5.0],[86.24,5.0]], vierte: [[91.36,5.0],[96.48,5.0]], arenaN: [[101.6,1.5,0.247],[103.22,1.5,0.103]], roceN: [[104.84,5.0],[109.96,5.0],[115.08,5.0]], rebanaN: [[120.2,0.66,0.06],[120.98,0.66,0.107],[121.76,0.66,0.099],[122.54,0.66,0.107],[123.32,0.66,0.097],[124.1,0.66,0.066],[124.88,0.66,0.094],[125.66,0.66,0.101]], pofN: [[126.44,0.42,0.066],[126.98,0.42,0.063],[127.52,0.42,0.064],[128.06,0.42,0.062],[128.6,0.42,0.057],[129.14,0.42,0.06]], regueroN: [[129.68,5.0],[134.8,5.0]], derrumbeN: [[139.92,2.9,0.266],[142.94,2.9,0.126]], crujeN: [[145.96,0.72,0.072],[146.8,0.72,0.035],[147.64,0.72,0.147],[148.48,0.72,0.101],[149.32,0.72,0.053],[150.16,0.72,0.133],[151.0,0.72,0.119],[151.84,0.72,0.09]], arenaT: [[152.68,1.5,0.204],[154.3,1.5,0.094]], roceT: [[155.92,5.0],[161.04,5.0]], rebanaT: [[166.16,0.66,0.097],[166.94,0.66,0.067],[167.72,0.66,0.103],[168.5,0.66,0.103],[169.28,0.66,0.103],[170.06,0.66,0.044],[170.84,0.66,0.097],[171.62,0.66,0.106]], pofT: [[172.4,0.42,0.057],[172.94,0.42,0.06],[173.48,0.42,0.067],[174.02,0.42,0.057],[174.56,0.42,0.063],[175.1,0.42,0.066]], regueroT: [[175.64,5.0],[180.76,5.0]], derrumbeT: [[185.88,2.9,0.093]], crujeT: [[188.9,0.72,0.142],[189.74,0.72,0.088],[190.58,0.72,0.141],[191.42,0.72,0.102],[192.26,0.72,0.085],[193.1,0.72,0.142]] };
/* lo mismo para el apartado Prueba, en snd/prueba.mp3 */
const RELAX2 = {"pluf":[[0.2,0.46,0.026],[0.78,0.46,0.026],[1.36,0.46,0.026],[1.94,0.46,0.026],[2.52,0.46,0.026],[3.1,0.46,0.026]],"chuf":[[3.68,0.52,0.027],[4.32,0.52,0.027],[4.96,0.52,0.027],[5.6,0.52,0.027],[6.24,0.52,0.027],[6.88,0.52,0.027],[7.52,0.52,0.027],[8.16,0.52,0.027],[8.8,0.52,0.027],[9.44,0.52,0.027]],"goma":[[10.08,5.0],[15.2,5.0],[20.32,5.0]],"desliza":[[25.44,5.0],[30.56,5.0]],"encaja":[[35.68,0.6,0.026]],"losa":[[36.4,0.8,0.033],[37.32,0.8,0.033],[38.24,0.8,0.033],[39.16,0.8,0.033],[40.08,0.8,0.033],[41.0,0.8,0.033],[41.92,0.8,0.033],[42.84,0.8,0.033],[43.76,0.8,0.033],[44.68,0.8,0.033]],"losita":[[45.6,0.6,0.036],[46.32,0.6,0.036],[47.04,0.6,0.036],[47.76,0.6,0.036],[48.48,0.6,0.036],[49.2,0.6,0.036],[49.92,0.6,0.036],[50.64,0.6,0.036],[51.36,0.6,0.036],[52.08,0.6,0.036]],"posa":[[52.8,1.4,0.04],[54.32,1.4,0.04],[55.84,1.4,0.04]],"roza":[[57.36,5.0],[62.48,5.0]],"estruja":[[67.6,5.0],[72.72,5.0],[77.84,5.0],[82.96,5.0]],"ploc":[[88.08,0.42,0.024],[88.62,0.42,0.024],[89.16,0.42,0.024],[89.7,0.42,0.024],[90.24,0.42,0.024],[90.78,0.42,0.024]],"plaf":[[91.32,0.7,0.027],[92.14,0.7,0.027],[92.96,0.7,0.027],[93.78,0.7,0.027],[94.6,0.7,0.027],[95.42,0.7,0.027]],"gira":[[96.24,5.0],[101.36,5.0],[106.48,5.0]],"tecla":[[111.6,0.3,0.02],[112.02,0.3,0.02],[112.44,0.3,0.02],[112.86,0.3,0.02],[113.28,0.3,0.02],[113.7,0.3,0.02],[114.12,0.3,0.02],[114.54,0.3,0.02],[114.96,0.3,0.02],[115.38,0.3,0.02],[115.8,0.3,0.02],[116.22,0.3,0.02]],"teclas":[[116.64,5.0],[121.76,5.0],[126.88,5.0]],"granitos":[[132.0,5.0],[137.12,5.0],[142.24,5.0]],"velo":[[147.36,0.68,0.27]],"manto":[[148.16,0.68,0.27]]};
/* y para «Doblar materiales», en snd/doblar.mp3 */
const RELAX3 = {"dseda":[[0.2,1.15],[1.47,1.15],[2.74,1.15],[4.01,1.15],[5.28,1.15]],"dpapel":[[6.55,1.05],[7.72,1.05],[8.89,1.05],[10.06,1.05],[11.23,1.05],[12.4,1.05]],"dcuero":[[13.57,1.15],[14.84,1.15],[16.11,1.15],[17.38,1.15],[18.65,1.15]],"dgoma":[[19.92,1.15],[21.19,1.15],[22.46,1.15],[23.73,1.15],[25.0,1.15]],"dcobre":[[26.27,1.5],[27.89,1.5],[29.51,1.25],[30.88,1.25],[32.25,1.25]],"dmuelle":[[33.62,1.1],[34.84,1.1],[36.06,1.1],[37.28,1.1]],"dboing":[[38.5,1.4,0.042],[40.02,1.4,0.042],[41.54,1.4,0.042]],"dmadera":[[43.06,0.95],[44.13,0.95]],"drompem":[[45.2,0.6,0.022],[45.92,0.6,0.022],[46.64,0.6,0.022]],"dastilla":[[47.36,0.28,0.022],[47.76,0.28,0.022],[48.16,0.28,0.022],[48.56,0.28,0.022],[48.96,0.28,0.022]],"dchoco":[[49.36,0.35,0.022],[49.83,0.35,0.022],[50.3,0.35,0.022],[50.77,0.35,0.022]],"dcristal":[[51.24,1.3,0.026]],"dtrizas":[[52.66,0.34,0.022],[53.12,0.34,0.022],[53.58,0.34,0.022],[54.04,0.34,0.022],[54.5,0.34,0.022],[54.96,0.34,0.022],[55.42,0.34,0.022],[55.88,0.34,0.022]]};
/* y el mármol, en snd/marmol.mp3 */
const RELAX4 = {"mtok":[[0.2,0.6,0.036],[0.92,0.6,0.039],[1.64,0.6,0.039],[2.36,0.6,0.037],[3.08,0.6,0.039],[3.8,0.6,0.046],[4.52,0.6,0.038]],"mtic":[[5.24,0.45,0.038],[5.81,0.45,0.046],[6.38,0.45,0.039],[6.95,0.45,0.037],[7.52,0.45,0.039],[8.09,0.45,0.038]],"mpon":[[8.66,0.951,0.039],[9.731,0.951,0.04],[10.802,0.951,0.04]],"mroce":[[11.873,6.0],[17.993,6.0]]};
Object.assign(RELAX, RELAX2, RELAX3, RELAX4); for (const n in RELAX) FXN[n] = RELAX[n].length;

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
  /* asmr (todo el apartado Relax): silencio y sólo el ruido del material. d: lo que sigue sonando tras el contacto; en: segundos que faltan
     para el contacto. Avisando antes, la toma entra suave y su momento fuerte cae justo en el corte */
  fx(n, v = .6, pan = 0, r = 1, d = 0, en = 0, su = 0) {
    if (this.asmr && !ASMR[n]) return;
    if (ASMR[n]) { const u = this.ra || (this.ra = {}); const t = this.t + en, h = t - (u[n] ?? -9), pof = n.startsWith('pof'); if (h < .07 || (pof && Math.abs(t - (this.tco ?? -9)) < .06 && v < .6) || (pof && h < .2 && v < 1.3 * u[n + 'v'])) return; u[n] = t; u[n + 'v'] = v; if (n.startsWith('rebana')) this.tco = t; return this.sink({ t, k: 'f', n, v, p: clamp(pan, -1, 1) * .6, r, d, su, i: mod(Math.floor(this.t * 977), FXN[n] || 1) }); }
    const f = { n, v, p: pan, r }; if (n === 'boom' || n === 'snap') return this.emite(f, .8);
    if (n === 'riser' || n === 'whoosh') { if (this.t - this.lgT > 1) { this.lgT = this.t; this.emite(f, .6); } return; }
    if (!this.qf || (n === 'shatter') > (this.qf.n === 'shatter') || (n === this.qf.n && v > this.qf.v)) this.qf = f;
  }
  /* colchón de fondo: crece con la tensión de la escena */
  /* sonido continuo: tramos que se pisan, con el volumen v pegado a la velocidad de lo que se mueve; el paso en que nadie lo pide, se calla */
  cama(n, v, cada, pan = 0, r = 1) { if (this.asmr) (this.pide || (this.pide = {}))[n] = [Math.max(.001, v), cada, pan, r]; }
  /* al final del paso se decide qué se oye. Dos roces sonando juntos se emborronan: manda el más fuerte y el otro se aparta, y el cambio de
     uno a otro es un fundido. Mientras la hoja corta, el roce le deja sitio */
  mezcla() {
    const P = this.pide; if (!P) return; this.pide = null; let s = 0, m = 0; for (const n in P) { const v = P[n][0]; s += v ** 16; m = Math.max(m, v); }
    const k = m / Math.sqrt(s), d = this.t - (this.tco ?? -9), c = 1 - .38 * Math.exp(-(d * d) / (d < 0 ? .003 : .012)); for (const n in P) { const [v, cada, pan, r] = P[n]; this.capa(n, v ** 8 * k * c, cada, pan, r); }
  }
  capa(n, v, cada, pan, r) {
    if (cada > 1.5) cada = Score.tramo; const c = this.cm || (this.cm = {}), q = c[n] || (c[n] = { l: 0, e: -9, p: 0 }), t = this.t, a = q.l === 0; q.s = t; v = Math.max(.001, a ? v : q.v + (v - q.v) * .22); q.v = v;
    if (a || (t - q.e > .025 && Math.abs(v - q.l) > .02)) { q.l = v; q.e = t; this.sink({ t, k: 'f', n, q: v }); }
    if (a || t >= q.p) { const d = !a ? 0 : cada > 1.5 ? .2 + mod(t * 613.7, 1) * (cada - .7) : .2; q.p = t + (cada > 1.5 ? (cada - d) / r : cada); this.sink({ t, k: 'f', n, c: 1, a: d, v: 1, p: clamp(pan, -1, 1) * .6, r, i: mod(Math.floor(t * 977), FXN[n] || 1) }); }
  }
  cierra() { this.mezcla(); for (const n in this.cm) { const q = this.cm[n]; if (q.l && q.s < this.t - 1e-6) { q.l = 0; this.sink({ t: this.t, k: 'f', n, q: 0 }); } } }
  pad(l) { if (this.asmr) return this.cierra(); this.suelta(); if (this.noPad || this.song) return; const i = Math.floor(this.t / this.bar); if (i !== this.ci || Math.abs(l - this.lvl) > .06 || this.t - this.padT > 1) { this.ci = i; this.lvl = l; this.padT = this.t; this.sink({ t: this.t, k: 'p', l, c: this.chord().map(x => x + this.root + 12) }); } }
  finale(v = 1) {
    if (this.asmr) return;
    if (this.fT === this.t) return; this.fT = this.t; this.q = this.qf = null; this.finT = this.t + .5;    // un solo acorde aunque se pida dos veces a la vez
    const s = this.song, mn = s ? (s.r === undefined ? 0 : s.m) : this.sc[1] === 3, c = s ? [0, mn ? 3 : 4, 7, 12] : this.ch[0], r = s ? 36 + mod((s.r ?? s[s.length - 1]) + this.pitch0, 12) : this.root; this.fx('boom', v, 0, 1); if (!this.noPad) this.sink({ t: this.t, k: 'p', l: 0, c: c.map(x => x + r + 12) });
    [0, 7, 12, 16 - (mn ? 1 : 0), 24].forEach((x, i) => this.sink({ t: this.t + i * .06, c: i, k: 'n', m: r + 12 + x, v: .62 * v, p: (i % 2 ? .4 : -.4), ins: this.ins }));
  }
}

Score.tramo = 2;      // cada cuántos segundos entra otro tramo de un sonido continuo de Relax: lo que duran las grabaciones menos el fundido

/* ---------- reproductor ---------- */
class Player {
  constructor(ctx, dest, o = {}) {
    this.ctx = ctx; this.own = o.own || null; this.ownMode = o.ownMode || 'golpe'; this.pos = 0; this.pT = -9; const G = v => { const g = ctx.createGain(); g.gain.value = v; return g; };
    this.k = Player.chain(ctx, dest); this.out = this.k.out; this.bus = G(.9); this.bus.connect(this.k.inp); this.seco = G(.74); this.seco.connect(this.k.out);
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
  static warm(order) { try { const w = new Worker('js/warm.js?v=39'); w.onmessage = ({ data: [k, a, b, r] }) => { if (k === 'fin') w.terminate(); else if (k === 'ir') Player.ir(r, [a, b]); else Player.buf(k, () => b ? [a, b] : a); }; w.onerror = () => w.terminate(); w.postMessage(order); } catch (e) { } }
  /* grabaciones de Relax: se piden una vez y sustituyen a lo calculado */
  static graba() {
    return Player._g || (Player._g = (async () => {
      const v = await Promise.all([['relax.mp3?v=8', RELAX, n => !RELAX2[n] && !RELAX3[n] && !RELAX4[n]], ['prueba.mp3?v=11', RELAX2, () => true], ['doblar.mp3?v=1', RELAX3, () => true], ['marmol.mp3?v=5', RELAX4, () => true]].map(async ([f, T, si]) => {
        const a = await (await fetch('snd/' + f)).arrayBuffer(), c = new OfflineAudioContext(2, 1, 48000), b = await new Promise((s, n) => { const p = c.decodeAudioData(a, s, n); if (p) p.catch(n); }), R = b.sampleRate, x = b.getChannelData(0); let m = 0, k = 0; for (let i = 0; i < .27 * R; i++) if (Math.abs(x[i]) > m) { m = Math.abs(x[i]); k = i; }
        const o = []; for (const n in T) if (si(n)) T[n].forEach(([t, d], i) => { const s = Math.max(0, Math.round(k + t * R)), l = d * R | 0, q = new AudioBuffer({ length: l, sampleRate: R, numberOfChannels: 2 }); for (let c = 0; c < 2; c++) q.copyToChannel(b.getChannelData(Math.min(c, b.numberOfChannels - 1)).subarray(s, s + l), c); o.push(['f' + n + i, q]); }); return o;
      })), M = Player._b || (Player._b = new Map()); for (const [k, q] of v.flat()) M.set(k, q); Player.fu = 1; Score.tramo = RELAX.roce[0][1] - .4; return true;
    })().catch(e => { console.warn('grabaciones', e); Player._g = null; return false; }));
  }
  play(b, when, rate, vol, pan, bus = this.bus, desde = 0) {
    const c = this.ctx, s = c.createBufferSource(), g = c.createGain(); s.buffer = b; s.playbackRate.value = rate; g.gain.value = vol; s.connect(g);
    if (pan && c.createStereoPanner) { const p = c.createStereoPanner(); p.pan.value = pan; g.connect(p); p.connect(bus); } else g.connect(bus);
    s.start(when, desde); this.live.add(s); s.onended = () => { this.live.delete(s); g.disconnect(); }; g._s = s; return g;
  }
  /* una sola mano: cuando llega un gesto nuevo, el anterior del mismo tipo se retira; si se amontonan, el grano se pierde y suena a soplido */
  turno(n, when) { const u = this.tu || (this.tu = {}), g = this.ctx.createGain(); g.connect(this.seco); if (u[n]) u[n].gain.setTargetAtTime(0, Math.max(0, when - .035), .045); return u[n] = g; }
  /* un contacto: el momento fuerte de la toma cae en when. Si no da tiempo (en directo, un golpe que nadie esperaba), se entra ya empezada */
  toque(e, when, v) {
    const m = (Player.fu && RELAX[e.n] && RELAX[e.n][e.i] && RELAX[e.n][e.i][2] || 0) / e.r, s = Math.max(when - m, this.ctx.currentTime), x = Math.max(0, (s - when + m) * e.r), w = s + m - x / e.r, g = this.play(Player.buf('f' + e.n + e.i, () => FXS[e.n](e.i)), s, e.r, v, e.p, this.turno(e.n, w), x);
    if (x > .002 || e.d) { g.gain.setValueAtTime(e.d ? v * .3 : 0, s); g.gain.linearRampToValueAtTime(v, Math.max(s + .014, e.d ? w : 0)); } if (e.d) { const f = Math.max(w, s + .014) + Math.max(.02, e.d); g.gain.linearRampToValueAtTime(v * .8, f); g.gain.setTargetAtTime(0, f, e.d < .05 ? .022 : .06); }
  }
  /* un gesto suave: la mano entra poco a poco al tocar, llega a su punto en when y se va con ella; su: cuántos dB se le quitan a los agudos, que son los que raspan */
  suave(e, when, v) {
    const c = this.ctx, m = Player.fu && RELAX[e.n] && RELAX[e.n][e.i] && RELAX[e.n][e.i][2] || 0, a = Math.max(when - (e.d ? e.d * .35 : .09), c.currentTime), w = Math.max(when, a + .03), f = c.createBiquadFilter(); f.type = 'highshelf'; f.frequency.value = 3800; f.gain.value = -e.su; f.connect(this.turno(e.n, a));
    const g = this.play(Player.buf('f' + e.n + e.i, () => FXS[e.n](e.i)), a, e.r, v, e.p, f, Math.max(0, m - (w - a) * e.r)).gain; g.setValueAtTime(0, a); g.linearRampToValueAtTime(v * .45, a + (w - a) * .4); g.linearRampToValueAtTime(v, w); if (e.d) { g.linearRampToValueAtTime(v * .75, w + e.d); g.setTargetAtTime(0, w + e.d, .10); }
  }
  /* como el pedal del piano: al sonar una nota, la anterior se va y las de antes se apagan. Las de un acorde (c) se dejan */
  apaga(g, when, c) { const l = this.nn || (this.nn = []); if (!c) { l.forEach((x, i) => x.gain.setTargetAtTime(0, when + .01, i === l.length - 1 ? .22 : .09)); this.nn = l.slice(-1); } this.nn.push(g); }
  ev(e, when) {
    if (e.k === 'b') return this.beat(e, when); if (e.k === 'n' && this.own) return this.mine(e, when);
    if (e.k === 'n') { const [b, r] = Player.note(e.ins, e.m); this.apaga(this.play(b, when, r, e.v * .5 * (e.m < 55 ? 1.15 : e.m > 80 ? .75 : 1), e.p), when, e.c); }
    else if (e.k === 'f' && ASMR[e.n]) {      // de cerca: sin sala ni compresor; suave, para que el limitador no llegue a tocarlo
      const M = this.cm || (this.cm = {}); if ((e.c || e.q != null) && !M[e.n]) { M[e.n] = this.ctx.createGain(); M[e.n].gain.value = 0; M[e.n].connect(this.seco); }
      if (e.q != null) return M[e.n].gain.setTargetAtTime(e.q, when, e.q ? .03 : .08);
      const v = e.v * .8 * (FXV[e.n] || 1); if (!e.c) return e.su ? this.suave(e, when, v) : this.toque(e, when, v); const g = this.play(Player.buf('f' + e.n + e.i, () => FXS[e.n](e.i)), when, e.r, v, e.p, M[e.n], e.a || 0), m = M[e.n]; if (e.a && m._u) for (const q of m._u) { q.gain.setTargetAtTime(0, when, .02); try { q._s.stop(when + .16); } catch (x) { } } m._u = e.a ? [g] : [...(m._u || []).slice(-1), g];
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
