/* beats.js: música electrónica de gimnasio para las prensas a ritmo fijo. Todo se compone y se sintetiza aquí.
   Ritmo es la partitura: sabe en qué segundo cae cada golpe y cada drop, y las escenas se mueven con ella. */
'use strict';

/* ---------- instrumentos ---------- */
const BM = [28, 33, 38, 43, 48, 53, 58, 63, 68, 73, 78, 83, 88, 93];       // notas que se calculan; las demás salen de la más cercana
const hz = m => 440 * Math.pow(2, (m - 69) / 12);
const seg = s => new Float32Array(s * SR | 0);
/* diente de sierra sin zumbidos de más */
function sierra(o, f, a, ph) { const d = f / SR; let p = ph; for (let i = 0; i < o.length; i++) { let v = 2 * p - 1; if (p < d) { const t = p / d; v -= t + t - t * t - 1; } else if (p > 1 - d) { const t = (p - 1) / d; v -= t * t + t + t + 1; } o[i] += v * a; p += d; if (p >= 1) p -= 1; } }
/* filtro paso bajo con resonancia; fc(t) es el corte en Hz */
function filtro(o, fc, res = .2) { let l = 0, b = 0; const q = 1.4 - res * 1.3; for (let i = 0; i < o.length; i++) { const f = 2 * Math.sin(PI * Math.min(.16, fc(i / SR) / SR / 2)); for (let k = 0; k < 2; k++) { l += f * b; b += f * (o[i] - l - q * b); } o[i] = l; } return o; }
function env(o, f, at = .003, rl = .02) { const n = o.length; for (let i = 0; i < n; i++) o[i] *= f(i / SR) * Math.min(1, i / (at * SR)) * Math.min(1, (n - i) / (rl * SR)); return o; }
/* acorde de sierras desafinadas, en estéreo */
function coro(m, d, ancho = .13) { const f = hz(m); return [0, 1].map(c => { const o = seg(d), r = new RNG(m * 7 + c); for (let k = -3; k <= 3; k++) sierra(o, f * Math.pow(2, (k * ancho + (c - .5) * .05) / 12), k ? .15 : .24, r.n()); return o; }); }
const TON = {
  /* lead ancho y sostenido */
  lead: m => coro(m, 1.7).map(o => env(filtro(o, () => 9500, .15), t => .75 + .25 * Math.exp(-t * 9), .004, .05)),
  /* lead de rave: sierras saturadas con una octava grave debajo; el sonido de festival */
  rave: m => { const f = hz(m); return coro(m, 1.5, .17).map(o => { sierra(o, f / 2, .3, .25); for (let i = 0; i < o.length; i++) o[i] = Math.tanh(o[i] * 2.6) * .62; return env(filtro(o, t => 1500 + 5200 * Math.exp(-t * 7), .35), t => .7 + .3 * Math.exp(-t * 8), .003, .05); }); },
  /* retumbe entre bombo y bombo */
  rumble: m => { const o = seg(.24), f = hz(m); for (let i = 0; i < o.length; i++) { const w = TAU * f * i / SR; o[i] = Math.tanh(Math.sin(w) * 1.9 + Math.sin(w * 2) * .35) * .8; } return env(o, t => Math.exp(-t * 7), .006, .05); },
  /* golpe corto de acorde */
  stab: m => coro(m, .55, .1).map(o => env(filtro(o, t => 500 + 8500 * Math.exp(-t * 11), .35), t => Math.exp(-t * 5.5), .002, .05)),
  /* nota pinzada para arpegios y melodías suaves */
  pluck: m => { const o = seg(.6), f = hz(m); sierra(o, f, .3, 0); sierra(o, f * 1.006, .3, .4); sierra(o, f * 2.003, .13, .2); return env(filtro(o, t => 350 + 6500 * Math.exp(-t * 16), .45), t => Math.exp(-t * 6.5), .002, .05); },
  /* bajo gordo, con peso y mordida */
  bass: m => { const o = seg(.7), f = hz(m); sierra(o, f, .5, 0); sierra(o, f * 1.008, .4, .5); filtro(o, t => 180 + 2600 * Math.exp(-t * 9), .4); for (let i = 0; i < o.length; i++) o[i] = Math.tanh(o[i] * 1.6 + Math.sin(TAU * f * i / SR) * .75) * .8; return env(o, t => Math.exp(-t * 1.6), .003, .04); },
  /* bajo que gruñe */
  growl: m => { const o = seg(.6), f = hz(m); let l = 0, b = 0, l2 = 0, b2 = 0; for (let i = 0; i < o.length; i++) { const t = i / SR, w = TAU * f * t, x = Math.sin(w + 5.5 * Math.exp(-t * 4) * Math.sin(w * 2 + .7) + 2.2 * Math.sin(w * .5)), y = .5 - .5 * Math.cos(TAU * Math.min(1, t * 4.2)), f1 = 2 * Math.sin(PI * (320 + 950 * y) / SR), f2 = 2 * Math.sin(PI * (900 + 2100 * y) / SR); l += f1 * b; b += f1 * (x - l - .22 * b); l2 += f2 * b2; b2 += f2 * (x - l2 - .2 * b2); o[i] = Math.tanh(b * .8 + b2 * .55 + Math.sin(w) * .75) * .8; } return env(o, t => 1 - t * .5, .003, .06); },
  /* línea ácida */
  acid: m => { const o = seg(.32); sierra(o, hz(m), .8, 0); filtro(o, t => 260 + 3600 * Math.exp(-t * 15), .93); for (let i = 0; i < o.length; i++) o[i] = Math.tanh(o[i] * 1.7) * .7; return env(o, t => Math.exp(-t * 5), .002, .04); },
  /* bajo de goma, el del slap house */
  slap: m => { const o = seg(.5), f = hz(m); for (let i = 0; i < o.length; i++) { const t = i / SR, w = TAU * f * t; o[i] = Math.tanh(1.5 * Math.sin(w + 3.2 * Math.exp(-t * 13) * Math.sin(w)) + .5 * Math.exp(-t * 26) * Math.sin(w * 4)) * .85; } return env(o, t => Math.exp(-t * 4), .002, .05); },
  /* cencerro afinado, el del phonk: dos ondas cuadradas que no casan del todo */
  cow: m => { const o = seg(.5), f = hz(m); for (const [r, a] of [[1, .5], [1.483, .3]]) for (let h = 1; h < 14; h += 2) { const w = TAU * f * r * h / SR; if (w > 2.6) break; for (let i = 0; i < o.length; i++) o[i] += Math.sin(w * i) * a / Math.pow(h, .85); } for (let i = 0; i < o.length; i++) o[i] = Math.tanh(o[i] * 1.7) * .75; return env(o, t => .55 * Math.exp(-t * 22) + .45 * Math.exp(-t * 6.5), .001, .05); },
  /* hoover de rave: sierras que suben hasta la nota, con su octava grave */
  hoover: m => { const o = seg(1.2), f = hz(m); [[1, .26, 0], [1.012, .22, .3], [.988, .22, .6], [.5, .3, .2], [2.006, .1, .8]].forEach(([r, a, ph]) => { let p = ph; for (let i = 0; i < o.length; i++) { const t = i / SR, d = f * r * (1 - .3 * Math.exp(-t * 26)) * (1 + .004 * Math.sin(TAU * 5.5 * t)) / SR; let v = 2 * p - 1; if (p < d) { const u = p / d; v -= u + u - u * u - 1; } else if (p > 1 - d) { const u = (p - 1) / d; v -= u * u + u + u + 1; } o[i] += v * a; p += d; if (p >= 1) p -= 1; } }); filtro(o, t => 2200 + 3600 * Math.exp(-t * 5), .4); for (let i = 0; i < o.length; i++) o[i] = Math.tanh(o[i] * 1.8) * .7; return env(o, t => .75 + .25 * Math.exp(-t * 6), .004, .05); },
  /* chirrido de hardstyle: sierra muy saturada con el filtro abriéndose */
  screech: m => { const o = seg(1.1), f = hz(m); sierra(o, f, .6, 0); sierra(o, f * 1.007, .5, .5); for (let i = 0; i < o.length; i++) o[i] = Math.tanh(o[i] * 3); filtro(o, t => 1100 + 3400 * Math.pow(Math.sin(PI * Math.min(1, .15 + t * 2.6)), 2), .78); for (let i = 0; i < o.length; i++) o[i] = Math.tanh(o[i] * 1.1) * .66; return env(o, t => .8 + .2 * Math.exp(-t * 8), .003, .05); },
  /* campana brillante */
  bell: m => { const o = seg(1.3), f = hz(m); for (let i = 0; i < o.length; i++) { const t = i / SR, w = TAU * f * t; o[i] = (Math.sin(w + 2.2 * Math.exp(-t * 7) * Math.sin(w * 3.5)) * .6 + Math.sin(w * 2.003) * .22 * Math.exp(-t * 5)) * .9; } return env(o, t => Math.exp(-t * 3.2), .001, .1); },
  /* bajo de dos sierras que se pelean */
  reese: m => { const o = seg(.8), f = hz(m); sierra(o, f * .991, .5, 0); sierra(o, f * 1.009, .5, .4); filtro(o, t => 420 + 900 * Math.exp(-t * 6), .35); for (let i = 0; i < o.length; i++) o[i] = Math.tanh(o[i] * 1.9 + Math.sin(TAU * f * i / SR) * .7) * .75; return env(o, t => Math.exp(-t * .9), .003, .04); },
  /* bajo rabioso: modulación de frecuencia muy saturada y con una boca que se abre y se cierra */
  furia: m => { const o = seg(1.1), f = hz(m), w0 = TAU * f / SR; sierra(o, f * 1.006, .45, .2); let a = 0, b = 0, a2 = 0, b2 = 0; for (let i = 0; i < o.length; i++) { const t = i / SR, w = w0 * i, x = Math.tanh((Math.sin(w + (3.4 + 1.6 * Math.sin(TAU * 5 * t)) * Math.sin(w * 1.5 + .4)) + o[i]) * 2.4), y = .5 - .5 * Math.cos(TAU * t * 5), f1 = 2 * Math.sin(PI * (260 + 620 * y) / SR), f2 = 2 * Math.sin(PI * (1100 + 1500 * y) / SR); a += f1 * b; b += f1 * (x - a - .34 * b); a2 += f2 * b2; b2 += f2 * (x - a2 - .3 * b2); o[i] = Math.tanh((b * .8 + b2 * .5 + Math.sin(w) * .95) * 1.7) * .8; } return env(o, t => 1 - t * .35, .003, .06); },
  /* lead que grita: sierras que resbalan hasta la nota, recortadas a lo bruto */
  grito: m => { const o = seg(1), f = hz(m); [[1, .5, 0], [1.013, .4, .35], [.5, .45, .6]].forEach(([r, a, ph]) => { let p = ph; for (let i = 0; i < o.length; i++) { const t = i / SR; p += f * r * (1 + .5 * Math.exp(-t * 34)) * (1 + .006 * Math.sin(TAU * 6 * t)) / SR; o[i] += Math.asin(Math.sin(TAU * p)) * a; } }); for (let i = 0; i < o.length; i++) o[i] = Math.tanh(Math.sin(o[i] * 2.6) * 2.8); filtro(o, t => 1500 + 2600 * Math.exp(-t * 5), .6); for (let i = 0; i < o.length; i++) o[i] = Math.tanh(o[i] * 1.3) * .6; return env(o, t => .7 + .3 * Math.exp(-t * 7), .003, .05); },
  /* bajo cortito y seco que galopa */
  psy: m => { const o = seg(.2), f = hz(m); sierra(o, f, .7, 0); filtro(o, t => 240 + 3000 * Math.exp(-t * 34), .5); for (let i = 0; i < o.length; i++) o[i] = Math.tanh(o[i] * 1.5 + Math.sin(TAU * f * i / SR) * .8) * .8; return env(o, t => Math.exp(-t * 9), .0015, .03); },
  /* 808 largo */
  sub: m => { const o = seg(1.3), f = hz(m); let p = 0; for (let i = 0; i < o.length; i++) { const t = i / SR; p += TAU * f * (1 + 1.6 * Math.exp(-t * 38)) / SR; o[i] = Math.tanh(Math.sin(p) * 2.1) * .8; } return env(o, t => Math.exp(-t * 1.7), .002, .1); },
};
const TONB = { bass: [28, 58], growl: [28, 58], sub: [28, 53], slap: [28, 58], acid: [33, 73], lead: [38, 93], stab: [38, 88], rave: [38, 83], rumble: [28, 43], pluck: [48, 93], cow: [48, 93], hoover: [38, 88], screech: [43, 88], bell: [48, 93], reese: [28, 58], psy: [28, 58], furia: [28, 53], grito: [43, 83] };
const PER = {
  /* bombo seco y con pegada */
  kick() { const o = seg(.42); let p = 0; for (let i = 0; i < o.length; i++) { const t = i / SR; p += TAU * (47 + 95 * Math.exp(-t * 24) + 420 * Math.exp(-t * 130)) / SR; o[i] = Math.tanh(Math.sin(p) * 2.1 * Math.exp(-t * 6.2)); } return env(o, () => .98, .0006, .05); },
  /* bombo de techno: más grave, más largo y saturado */
  tek() { const o = seg(.44); let p = 0, l = 0; for (let i = 0; i < o.length; i++) { const t = i / SR; p += TAU * (43 + 110 * Math.exp(-t * 26) + 520 * Math.exp(-t * 140)) / SR; const v = Math.tanh(Math.sin(p) * (4.2 * Math.exp(-t * 4.6) + .3)); l += (v - l) * .62; o[i] = l * Math.exp(-t * 2.6); } return env(o, () => .98, .0005, .08); },
  /* explosión del drop */
  bomba() { return [61, 62].map(s => { const o = seg(2.6), z = noise(o.length, s); let p = 0, l = 0; for (let i = 0; i < o.length; i++) { const t = i / SR; p += TAU * (33 + 90 * Math.exp(-t * 5)) / SR; l += (z[i] - l) * (.02 + .3 * Math.exp(-t * 5)); o[i] = Math.tanh(Math.sin(p) * 2.4 * Math.exp(-t * 1.7) + l * 2.2 * Math.exp(-t * 2.4)) * .85; } return env(o, () => 1, .001, .3); }); },
  /* bombo de hardstyle: golpe y cola saturada */
  hard() { const o = seg(.36); let p = 0, l = 0; for (let i = 0; i < o.length; i++) { const t = i / SR; p += TAU * (49 + 130 * Math.exp(-t * 19) + 500 * Math.exp(-t * 110)) / SR; const v = Math.tanh(Math.sin(p) * (3 + 9 * Math.min(1, t * 9)) * Math.exp(-t * 2.4)); l += (v - l) * .5; o[i] = l; } return env(o, t => .9 * Math.exp(-t * 1.6), .0006, .06); },
  /* bombo de hardcore: pegada seca y una cola que aúlla de tan saturada */
  gaba() { const o = seg(.56), z = noise(o.length, 71); let p = 0, l = 0, h = 0; for (let i = 0; i < o.length; i++) { const t = i / SR; p += TAU * (50 + 150 * Math.exp(-t * 20) + 760 * Math.exp(-t * 125)) / SR; const x = Math.sin(p), v = Math.tanh((x + .28 * Math.sin(p * 2 + 1)) * (2.2 + 15 * Math.min(1, t * 11)) * Math.exp(-t * 1.3)), y = v + .3 * Math.sin(v * 5.5) * Math.min(1, t * 16) + z[i] * .5 * Math.exp(-t * 260); l += (y - l) * .44; h += (l - h) * .0022; o[i] = Math.tanh((l - h) * 1.25) * .95; } return env(o, t => Math.exp(-t * 2.1), .0005, .12); },
  /* misil: un desgarro que cae en picado hasta el grave */
  misil() { return [72, 73].map((s, c) => { const o = seg(.72), z = noise(o.length, s); let p = c * .3, q = 0, l = 0; for (let i = 0; i < o.length; i++) { const t = i / SR, f = 42 + 1500 * Math.exp(-t * 8.5); p += f / SR; q += f * (1.02 + c * .01) / SR; l += (z[i] - l) * (.05 + .5 * Math.exp(-t * 7)); const x = (2 * (p % 1) - 1) + (2 * (q % 1) - 1); o[i] = Math.tanh((x * .8 + l * 1.5) * (1 + .6 * Math.sin(TAU * 83 * t)) * 2.4) * .7; } filtro(o, t => 500 + 7500 * Math.exp(-t * 6), .3); return env(o, t => Math.exp(-t * 4.6), .001, .1); }); },
  clap() { const n = seg(.32).length, z = noise(n, 31), o = new Float32Array(n); let l = 0, b = 0; for (let i = 0; i < n; i++) { const t = i / SR, e = [0, .011, .022].reduce((a, x) => a + (t >= x ? Math.exp(-(t - x) * 190) : 0), 0) * .7 + (t > .03 ? Math.exp(-(t - .03) * 17) : 0); l += .24 * b; b += .24 * (z[i] - l - .6 * b); o[i] = b * e * .95; } return o; },
  snare() { const n = seg(.26).length, z = noise(n, 33), o = new Float32Array(n); let p = 0, q = 0; for (let i = 0; i < n; i++) { const t = i / SR; p += TAU * (185 + 160 * Math.exp(-t * 60)) / SR; o[i] = Math.tanh((z[i] - q * .5) * .75 * Math.exp(-t * 17) + Math.sin(p) * .9 * Math.exp(-t * 21)); q = z[i]; } return env(o, () => .85, .0008, .03); },
  hat() { const n = seg(.06).length, z = noise(n, 35), o = new Float32Array(n); let a = 0, b = 0; for (let i = 0; i < n; i++) { const h = z[i] - 2 * a + b; b = a; a = z[i]; o[i] = h * .28 * Math.exp(-i / SR * 85); } return o; },
  open() { const n = seg(.26).length, z = noise(n, 36), o = new Float32Array(n); let a = 0, b = 0; for (let i = 0; i < n; i++) { const h = z[i] - 2 * a + b; b = a; a = z[i]; o[i] = h * .24 * Math.exp(-i / SR * 14); } return env(o, () => 1, .002, .03); },
  crash() { return [41, 42].map(s => { const n = seg(2.2).length, z = noise(n, s), o = new Float32Array(n); let a = 0; for (let i = 0; i < n; i++) { o[i] = (z[i] - a * .85) * .34 * Math.exp(-i / SR * 2.1); a = z[i]; } return env(o, () => 1, .002, .1); }); },
  /* la prensa: metal pesado */
  metal() { const o = seg(.55), z = noise(o.length, 37); let p = 0, l = 0; for (let i = 0; i < o.length; i++) { const t = i / SR; p += TAU * (62 + 120 * Math.exp(-t * 34)) / SR; l += (z[i] - l) * .3; let v = Math.sin(p) * .85 * Math.exp(-t * 11) + l * .9 * Math.exp(-t * 42); [[311, .16, 13], [487, .13, 16], [743, .11, 19], [1187, .08, 24], [1931, .06, 32]].forEach(([f, a, d]) => v += Math.sin(TAU * f * t) * a * Math.exp(-t * d)); o[i] = Math.tanh(v * 1.25) * .85; } return env(o, () => 1, .0008, .05); },
  /* bajada grave del drop */
  baja() { const o = seg(2); let p = 0; for (let i = 0; i < o.length; i++) { const t = i / SR; p += TAU * (30 + 75 * Math.exp(-t * 2.6)) / SR; o[i] = Math.tanh(Math.sin(p) * 1.6) * .8 * Math.exp(-t * 1.5); } return env(o, () => 1, .003, .2); },
  /* subida: dura 4 s y se estira al hueco que haya */
  sube() { return [51, 52].map(s => { const n = seg(4).length, z = noise(n, s), o = new Float32Array(n); let l = 0, b = 0, p = 0; for (let i = 0; i < n; i++) { const u = i / n, f = .03 + .5 * u * u; l += f * b; b += f * (z[i] - l - .5 * b); p += TAU * (160 + 900 * u * u) / SR; o[i] = (b * .3 + Math.asin(Math.sin(p)) * .1) * u * u; } return env(o, () => 1, .01, .01); }); },
};
/* memoria de un sonido con nota: clave, multiplicador de velocidad */
function tono(n, m) { const [a, b] = TONB[n]; let q = a; for (const x of BM) if (x >= a && x <= b && Math.abs(x - m) < Math.abs(q - m)) q = x; return [Player.buf('t' + n + q, () => TON[n](q)), Math.pow(2, (m - q) / 12)]; }
const percu = n => Player.buf('d' + n, PER[n]);

/* ---------- los temas ----------
   bpm; r: tónica (nota grave); pr: acorde de cada compás, en grados de la escala menor; pu: tiempos entre golpes de la prensa.
   k, c, h, o: bombo, palmada, plato y plato abierto en 16 pasos. b: bajo (0 raíz, 5 quinta, 7 octava) y bi su sonido.
   m: melodía de cuatro compases en grados de la escala (hexadecimal, 7 es la octava), - alarga la nota. li: su sonido, mo: su octava.
   sc: escala, si no es la menor. sn: caja en vez de palmada. st: golpes de acorde. arp: arpegio en semicorcheas */
const MENOR = [0, 2, 3, 5, 7, 8, 10];
const X4 = { pu: 1, k: 'x...x...x...x...', c: '....x.......x...', o: '..x...x...x...x.', st: '................', mo: 12, li: 'rave', kick: 'tek' };      // siempre bombo a negras: cada bombo, un golpe
const FRI = [0, 1, 3, 5, 7, 8, 10];      // escala frigia: más oscura
const HC = { kick: 'gaba', sn: 1, h: '..x...x...x...x.', o: '......x.......x.' };      // batería de las de hardcore
/* volumen de cada bajo y de cada melodía */
const VB = { bass: .32, growl: .32, acid: .34, slap: .36, sub: .36, reese: .32, psy: .36, furia: .3 }, VL = { lead: .4, rave: .46, stab: .8, pluck: .85, acid: .34, cow: .52, hoover: .4, screech: .34, bell: .42, grito: .36 };
const TEMAS = [
  { n: 'Adrenalina', bpm: 132, r: 33, pr: [0, 5, 2, 6], h: '..x...x...x...x.', b: '..0.0.0...0.0.7.', bi: 'bass',
    m: ['7..7..7.7.9.7...', '9..9..9.9.7.5...', '9..9..9.9.b.9...', '8..8..8.a.8.6...'] },
  { n: 'Última repetición', bpm: 148, r: 33, pr: [5, 6, 0, 2], kick: 'hard', h: 'x.x.x.x.x.x.x.x.', b: '..0...0...0...0.', bi: 'bass',
    m: ['9---8-7-5---7---', '8---9-a-8---6---', '7---9-b-a-9-7---', '9---8-7-6---4---'] },
  { n: 'Sprint final', bpm: 145, r: 31, pr: [0, 0, 5, 6], h: 'x.x.x.x.x.x.x.x.', b: '..00..00..00..07', bi: 'growl',
    m: ['7.77.7.9.7.77.4.', '7.77.7.9.b.99.7.', '7.77.7.9.7.77.5.', '8.88.8.a.8.88.6.'] },
  { n: 'Bestia', bpm: 136, r: 28, pr: [0, 0, 5, 4], kick: 'hard', h: '..x...x...x...x.', b: '..0...0...0..00.', bi: 'growl',
    m: ['7-----7-9---7---', '7-----7-b---9---', '7-----7-9---c---', 'b-----b-8---6---'] },
  { n: 'Fuego', bpm: 130, r: 29, pr: [0, 0, 5, 6], h: 'x.x.x.x.x.x.x.x.', b: '..00.0.0..00.07.', bi: 'growl', st: 'x..x..x.........',
    m: ['7..7..7.9..7..4.', '7..7..7.b..9..7.', '9..9..9.7..5..7.', '8..8..8.a..8..6.'] },
  { n: 'Kilómetro 42', bpm: 138, r: 33, pr: [5, 6, 0, 0], h: 'x.xxx.xxx.xxx.xx', b: '..00..00..00..07', bi: 'bass', li: 'lead', arp: 1,
    m: ['9-------7---9---', 'a-------8---a---', 'b-----------9---', '7-----8-9-------'] },
  { n: 'Hierro', bpm: 142, r: 28, pr: [0, 0, 0, 5], kick: 'hard', h: '..x...x...x...x.', b: '..70.07...70.570', bi: 'acid', bo: 12,
    m: ['7.....7.....7...', '7.....7..6..4...', '7.....7.....9...', '9.....9..8..7...'] },
  { n: 'Imparable', bpm: 128, r: 31, pr: [0, 5, 2, 6], h: '..x...x...x...x.', b: '..00.0.0..00.07.', bi: 'slap', mo: 24, st: '..x..x....x..x..',
    m: ['4.4.7..4.4.2.0..', '5.5.7..5.5.4.2..', '4.4.6..4.4.2.4..', '3.3.6..6.8.6.4..'] },
  { n: 'Sin excusas', bpm: 145, r: 28, pr: [0, 5, 6, 0], h: 'x.x.x.x.x.x.x.x.', b: '.000.000.000.007', bi: 'bass', st: 'x.....x.........',
    m: ['7-7.7.6.7-9.7.4.', '9-9.9.8.9-b.9.5.', 'a-a.a.9.a-8.a.6.', '7-7.9.7.6-4.6.7.'] },
  { n: 'La cima', bpm: 134, r: 29, pr: [5, 2, 6, 0], h: 'x.x.x.x.x.x.x.x.', b: '..00..0...00..0.', bi: 'bass', li: 'lead', st: 'x..x..x.x..x..x.',
    m: ['9--9--9-b---9---', '9--9--8-6---4---', '8--8--8-a---8---', '7--7--9-b---e---'] },
  /* phonk: cencerro, 808 y bombo a negras */
  { n: 'Modo bestia', bpm: 130, r: 29, pr: [0, 0, 1, 0], sc: FRI, li: 'cow', mo: 24, h: 'x.x.x.x.x.x.x.x.', b: '0..0..0...0.0...', bi: 'sub',
    m: ['7..7..a.9..7..4.', '7..7..a.b..a..9.', '8..8..b.a..8..5.', '7..7..a.9.7.4...'] },
  { n: 'Garaje', bpm: 135, r: 31, pr: [0, 0, 5, 1], sc: FRI, li: 'cow', mo: 24, h: 'x.xxx.xxx.xxx.xx', b: '0..0....0..0..0.', bi: 'sub',
    m: ['b.b..a.9..a.7...', 'b.b..a.9..7.9...', 'c.c..b.9..b.7...', '8.8..a.b..a.8...'] },
  { n: 'Medianoche', bpm: 128, r: 28, pr: [0, 5, 0, 6], li: 'cow', mo: 24, h: 'x.x.x.x.x.x.x.x.', b: '0.....0...0...0.', bi: 'sub',
    m: ['7.9.b..9.7..9...', '9.7.5..7.9..b...', '7.9.b..c.b..9...', 'a.8.6..8.a..9.8.'] },
  { n: 'Derrape', bpm: 140, r: 30, pr: [0, 0, 0, 1], sc: FRI, li: 'cow', mo: 24, h: 'x.xxx.xxx.xxx.xx', sn: 1, b: '0..0..0..0..0.0.', bi: 'reese',
    m: ['7777..9.7..4..7.', '7777..a.9..7..9.', '7777..9.7..4..7.', '8888..a.8..5..8.'] },
  { n: 'Colmillo', bpm: 132, r: 33, pr: [0, 1, 0, 6], sc: FRI, li: 'cow', mo: 24, h: '..x...x...x...x.', b: '..0..0..0.0..0.7', bi: 'growl',
    m: ['e..c..b.9..b..c.', 'c..b..a.8..a..b.', 'e..c..b.9..7..4.', '6..8..a.b..a..8.'] },
  { n: 'Sombra', bpm: 126, r: 32, pr: [0, 0, 3, 1], sc: FRI, li: 'cow', mo: 24, h: 'x.x.x.x.x.x.x.x.', b: '0...0.0...0.0...', bi: 'sub',
    m: ['4.7.9.7.b.9.7.9.', '4.7.9.7.c.b.9.7.', '3.7.a.7.c.a.7.a.', '5.8.a.8.c.a.8.5.'] },
  { n: 'Noche de hierro', bpm: 138, r: 29, pr: [0, 5, 6, 0], li: 'cow', mo: 24, kick: 'hard', h: 'x.xxx.xxx.xxx.xx', b: '..0..0.0..0..0.0', bi: 'reese',
    m: ['9..9..7.9.b.9.7.', '9..9..7.9.c.b.9.', 'a..a..8.a.d.c.a.', 'b..9..7.4.7.9.7.'] },
  /* hardstyle */
  { n: 'Titán', bpm: 150, r: 33, pr: [5, 6, 0, 4], kick: 'hard', li: 'screech', h: '..x...x...x...x.', b: '..0...0...0...0.', bi: 'bass',
    m: ['c---b-9---7-9---', 'd---c-a---8-a---', 'e---c-b---9-b---', 'b---9-8---6-8---'] },
  { n: 'Récord personal', bpm: 152, r: 31, pr: [0, 5, 2, 6], kick: 'hard', li: 'lead', h: 'x.x.x.x.x.x.x.x.', b: '..0...0...0...0.', bi: 'bass',
    m: ['b--b--c-b-9-7---', '9--9--b-9-7-5---', 'b--b--d-c-b-9---', 'a--a--b-a-8-6---'] },
  { n: 'Martillo', bpm: 155, r: 28, pr: [0, 0, 5, 6], kick: 'hard', li: 'screech', h: 'x.x.x.x.x.x.x.x.', b: '..00..00..00..00', bi: 'reese',
    m: ['7.7.7-9-7.7.b-9-', '7.7.7-9-c-b-9-7-', '9.9.9-b-9.9.c-b-', 'a.a.a-8-6-8-a-8-'] },
  { n: 'Invencible', bpm: 148, r: 29, pr: [5, 2, 6, 0], kick: 'hard', mo: 12, h: '..x...x...x...x.', b: '..0..00...0..07.', bi: 'bass',
    m: ['9---c---b---9---', 'b---9---7---9---', 'a---d---c---a---', 'b---9-8-7---4---'] },
  { n: 'Coliseo', bpm: 145, r: 30, pr: [0, 6, 5, 4], kick: 'hard', li: 'hoover', st: 'x.......x.......', h: 'x.x.x.x.x.x.x.x.', b: '..0...0...0...00', bi: 'growl',
    m: ['7--7--7-9-b-9---', '6--6--6-8-a-8---', '5--5--5-7-9-7---', '4--4--6-8-b-8---'] },
  /* techno */
  { n: 'Búnker', bpm: 140, r: 29, pr: [0, 0, 0, 1], sc: FRI, li: 'stab', h: '..x...x...x...x.', b: '..00..00..00..00', bi: 'psy',
    m: ['7.....7...7.....', '7.....7...8...7.', '7.....7...7.....', '8.....8...a...8.'] },
  { n: 'Máquina', bpm: 144, r: 31, pr: [0, 0, 0, 0], li: 'acid', h: 'x.xxx.xxx.xxx.xx', b: '.0.0.0.0.0.0.0.7', bi: 'psy',
    m: ['7.7a7.7.9.7b7.4.', '7.7a7.7.c.b97.4.', '7.7a7.7.9.7b7.4.', '7.4.7.9.b.9.7.4.'] },
  { n: 'Turbina', bpm: 138, r: 33, pr: [0, 0, 5, 6], li: 'hoover', h: '..x...x...x...x.', b: '..0...0...0..00.', bi: 'reese',
    m: ['7-----9-----7---', '7-----b-----9---', '9-----b-----9---', '8-----a-----8-6-'] },
  { n: 'Acero', bpm: 148, r: 28, pr: [0, 1, 0, 1], sc: FRI, kick: 'hard', li: 'stab', sn: 1, h: 'x.x.x.x.x.x.x.x.', b: '..0..0.0..0..0.0', bi: 'acid',
    m: ['7..7..7..7..8...', '8..8..8..8..a...', '7..7..7..7..b...', 'a..8..7..5..4...'] },
  /* trance y psy */
  { n: 'Horizonte', bpm: 138, r: 33, pr: [5, 6, 0, 2], li: 'lead', arp: 1, h: '..x...x...x...x.', b: '..00..00..00..00', bi: 'bass',
    m: ['c-----b---9-b---', 'a-----b---c-d---', 'e-----b---c-b---', 'b---9---7-9-----'] },
  { n: 'Amanecer', bpm: 136, r: 31, pr: [0, 5, 2, 6], li: 'bell', mo: 24, arp: 1, h: 'x.x.x.x.x.x.x.x.', b: '..0...0...0...0.', bi: 'bass',
    m: ['7-9-b---9-7-4---', '5-7-9---b-9-7---', '6-9-b---c-b-9---', '8-a-d---c-a-8---'] },
  { n: 'Segundo aire', bpm: 140, r: 29, pr: [0, 2, 5, 6], li: 'lead', arp: 1, h: 'x.xxx.xxx.xxx.xx', b: '.000.000.000.000', bi: 'bass',
    m: ['b-9-7-9-b---e---', 'b-9-6-9-b---d---', 'c-9-7-9-c---b---', 'a-8-6-8-a---b-a-'] },
  { n: 'Vértigo', bpm: 145, r: 28, pr: [0, 0, 1, 0], sc: FRI, li: 'acid', h: '..x...x...x...x.', b: '.000.000.000.000', bi: 'psy',
    m: ['7.9.b.7.9.b.c.b.', '7.9.b.7.9.b.e.c.', '8.a.c.8.a.c.d.c.', 'e.c.b.9.8.7.5.4.'] },
  { n: 'Hipnosis', bpm: 142, r: 30, pr: [0, 0, 5, 1], sc: FRI, li: 'bell', mo: 24, h: '..x...x...x...x.', b: '.000.000.000.007', bi: 'psy',
    m: ['7..9..7..b..9.7.', '7..9..7..c..b.9.', '5..9..7..b..9.7.', '8..a..8..c..a.8.'] },
  /* house de gimnasio */
  { n: 'Calentamiento', bpm: 124, r: 31, pr: [0, 5, 2, 6], kick: 'kick', li: 'pluck', mo: 24, st: '..x...x...x...x.', h: '..x...x...x...x.', b: '..0.0..0..0.0.7.', bi: 'slap',
    m: ['7..9..b.9.7.4...', '9..7..5.7.9.7...', '6..9..b.c.b.9...', '8..6..8.a.8.6...'] },
  { n: 'Sudor', bpm: 126, r: 29, pr: [0, 6, 5, 6], kick: 'kick', li: 'hoover', st: 'x..x..x...x.x...', h: 'x.x.x.x.x.x.x.x.', b: '..00.0.0..00.0.7', bi: 'slap',
    m: ['7.7..9.7.b..9...', '6.6..8.6.a..8...', '5.5..7.5.9..7...', '6.6..8.a.b..a.8.'] },
  { n: 'Potencia', bpm: 128, r: 33, pr: [0, 0, 5, 4], kick: 'kick', li: 'stab', h: 'x.x.x.x.x.x.x.x.', b: '..0..0.0..0..07.', bi: 'growl',
    m: ['7..7.7..9..9.b..', '7..7.7..c..b.9..', '9..9.9..b..b.c..', '8..8.8..a..8.6..'] },
  { n: 'Voltaje', bpm: 130, r: 28, pr: [0, 2, 6, 5], kick: 'kick', li: 'screech', mo: 12, h: 'x.xxx.xxx.xxx.xx', b: '0..0..0.0..0..7.', bi: 'reese',
    m: ['b.b.b.9.b..c.b..', 'b.b.b.9.b..d.b..', 'a.a.a.8.a..b.a..', '9.9.9.7.9..b.c..'] },
  /* rave y festival */
  { n: 'Avispero', bpm: 150, r: 32, pr: [0, 0, 6, 5], li: 'hoover', sn: 1, h: 'x.xxx.xxx.xxx.xx', b: '..0..0..0.0..0.0', bi: 'reese',
    m: ['7-7-9---7-4-7---', '7-7-b---9-7-9---', '6-6-a---8-6-8---', '5-5-9---c-b-9---'] },
  { n: 'Revolución', bpm: 146, r: 29, pr: [0, 5, 6, 4], st: 'x..x..x..x..x.x.', h: 'x.x.x.x.x.x.x.x.', b: '..0.0.0...0.0.0.', bi: 'bass',
    m: ['b.b.b..9b..c.b..', 'c.c.c..bc..e.c..', 'd.d.d..cd..c.a..', 'b.b.8..ab..8.6..'] },
  { n: 'Estampida', bpm: 160, r: 28, pr: [0, 0, 5, 6], kick: 'hard', li: 'rave', h: 'x.x.x.x.x.x.x.x.', b: '..0...0...0...0.', bi: 'growl',
    m: ['7.79..7.9.b.9.7.', '7.79..7.9.c.b.9.', '9.9b..9.b.c.b.9.', '8.8a..8.a.b.a.8.'] },
  { n: 'Estadio', bpm: 128, r: 30, pr: [5, 6, 0, 0], li: 'rave', st: 'x...............', h: '..x...x...x...x.', b: '0.......0..0..0.', bi: 'sub',
    m: ['c..c..c.b..9....', 'd..d..d.c..a....', 'b..b..b.9..7....', '7..9..b.c..b.9..'] },
  { n: 'Gladiador', bpm: 132, r: 33, pr: [0, 5, 3, 4], sc: [0, 2, 3, 5, 7, 9, 10], li: 'rave', h: 'x.x.x.x.x.x.x.x.', b: '..0..0..0..0.0..', bi: 'bass',
    m: ['7--9--b-e---c---', '9--b--c-e---b---', 'a--c--e-c---a---', 'b--9--8-6---4---'] },
  /* hardcore. g: golpes de las prensas de scenes12.js, X los gordos */
  { n: 'Trituradora', bpm: 160, r: 29, pr: [0, 0, 1, 0], sc: FRI, ...HC, li: 'grito', b: '0--0--0-0--0--1-', bi: 'furia',
    g: ['X.....X...x.....', 'X.....X...x.x...', 'X.....X...x.....', 'X...x...X.xx....'],
    m: ['7-..7-..8-7.....', '7-..7-..a-8.....', '7-..7-..8-7.....', 'b-..a-..8-7.5-..'] },
  { n: 'Zona cero', bpm: 165, r: 28, pr: [0, 0, 0, 1], sc: FRI, ...HC, li: 'hoover', b: '0-----0-0---0---', bi: 'furia',
    g: ['X.......X...x...', 'X....x..X.......', 'X.......X...x...', 'X...X...x.x.x...'],
    m: ['7-----8-7---4---', '7-----8-a---8---', '7-----8-7---b---', 'c---b---8---5---'] },
  { n: 'Misil', bpm: 155, r: 31, pr: [0, 0, 5, 1], sc: FRI, ...HC, li: 'grito', b: '0-0-0-0-0-0-0-7-', bi: 'furia',
    g: ['X..x....X.......', 'X..x....X...x...', 'X..x....X.......', 'X...X...xxx.....'],
    m: ['7.7.b-..a.8.7-..', '7.7.b-..c.b.a-..', '9.9.c-..b.9.7-..', '8.8.a-..8.7.5-..'] },
  { n: 'Rabia', bpm: 170, r: 30, pr: [0, 0, 6, 5], ...HC, li: 'screech', b: '0---0---0---0-0-', bi: 'furia',
    g: ['X.......X.......', 'X.......X...X...', 'X.......X.......', 'X...X...X...xx..'],
    m: ['7---9---b---9---', '7---9---c---b---', 'a---8---6---8---', '9---7---5---4---'] },
  { n: 'Hormigonera', bpm: 150, r: 28, pr: [0, 0, 0, 0], sc: FRI, ...HC, li: 'acid', b: '0--0--1-0--0--3-', bi: 'furia',
    g: ['X....x....X.....', 'X....x....X.x...', 'X....x....X.....', 'X..X..X...xxx...'],
    m: ['7.7.8.7.b.7.8.7.', '7.7.8.7.c.b.8.7.', '7.7.8.7.b.7.8.7.', 'e.c.b.a.8.7.5.4.'] },
  { n: 'Sin piedad', bpm: 175, r: 33, pr: [0, 1, 0, 6], sc: FRI, ...HC, li: 'cow', mo: 24, b: '0--0--0-0--0--0-', bi: 'furia',
    g: ['X.......X.....x.', 'X.......X.......', 'X.......X.....x.', 'X...X...X.x.x...'],
    m: ['7..7..a.9..7..8.', '8..8..b.a..8..5.', '7..7..a.9..b..c.', 'd..c..b.a..8..6.'] },
  { n: 'Taladro', bpm: 162, r: 32, pr: [0, 0, 1, 1], sc: FRI, ...HC, li: 'grito', b: '0-0---0-0-0---1-', bi: 'furia',
    g: ['X...x.....X.....', 'X...x.....X...x.', 'X...x.....X.....', 'X.....X...X.xx..'],
    m: ['b---....a-8-....', 'b---....c-b-....', 'c---....b-a-....', '8-a-b-..8-7-....'] },
  { n: 'Catacumba', bpm: 145, r: 28, pr: [0, 0, 5, 1], sc: [0, 1, 4, 5, 7, 8, 10], ...HC, li: 'hoover', b: '0-----0-0--0----', bi: 'furia',
    g: ['X.....X.....x...', 'X.....X.....x.x.', 'X.....X.....x...', 'X...X...X...xx..'],
    m: ['7---8---9---8---', '7---8---b---9---', 'c---b---9---8---', '9---8---7-------'] },
].map(x => ({ ...X4, ...x }));

class Ritmo extends Score {
  constructor(rng, sink, { tema, dur, pitch }) {
    super(rng, () => { }, { pad: false }); this.sink = sink; const T = this.tema = tema; this.tono = pitch || 0; this.spb = 60 / T.bpm; this.paso = this.spb / 4; this.bar = this.spb * 4; this.pu = this.spb * T.pu;      // pu: segundos entre golpe y golpe
    /* i entrada, b subida, D primer drop, r respiro, E segundo drop */
    let n = dur ? Math.max(6, Math.round((dur - 2.3) / this.bar)) : Math.round(43 / this.bar / 4) * 4; const P = n < 10 ? 'bb' + 'D'.repeat(n - 2) : n < 16 ? 'iibb' + 'D'.repeat(n - 4) : (d => 'iibb' + 'D'.repeat(d) + 'rrbb' + 'E'.repeat(n - 8 - d))(Math.floor((n - 8) / 8) * 4);
    this.plan = P; this.n = P.length; this.fin = this.n * this.bar; this.drops = [...P].flatMap((c, i) => /[DE]/.test(c) && c !== P[i - 1] ? [i * this.bar] : []); this.s = 0;
  }
  out() { return true; } fx() { } suelta() { }
  /* cada cuántos tiempos golpea la prensa: 1, 2 o 4 */
  cada(k) { this.pu = this.spb * k; }
  /* la caja se ha llenado antes de que acabe la canción: sube y remata en la explosión, dentro de `d` segundos */
  cierra(d) { this.ac(this.t, 'sube', .5, { r: 4 / d }); }
  finale() { if (this.t > this.fin - .1 || this.s > 1e8) return; this.s = 1e9; this.gan = 1; this.corta(this.t); this.remate(this.t); }
  ac(t, b, v, o) { if (b === this.tema.kick) (this.kk || (this.kk = [])).push(t); this.sink({ t, k: 'b', b, v: b === 'f' ? v : v * this.gan, ...o }); }
  /* latido suave de la imagen en el instante t: igual con cada bombo, también en los drops, y se apaga antes del siguiente */
  latido(t) { const l = this.kk || []; for (let i = l.length - 1; i >= 0; i--) if (l[i] <= t) return .25 * Math.exp((l[i] - t) / this.spb * 4.2); return 0; }
  /* nota del grado g de la escala menor */
  gr(g) { return this.tema.r + this.tono + (this.tema.sc || MENOR)[mod(g, 7)] + 12 * Math.floor(g / 7); }
  /* acorde del compás, recogido en una octava alrededor del centro */
  ac3(b, r = this.tema.pr[b % 4]) { return [0, 2, 4].map(x => { let m = this.gr(r + x) + 24; while (m > 61) m -= 12; while (m < 50) m += 12; return m; }); }
  drama() { return /[DE]/.test(this.plan[Math.min(this.n - 1, Math.floor(this.t / this.bar))]); }
  /* se llama en cada paso: apunta lo que va a sonar un poco antes de que toque, para que caiga clavado */
  pad() { const lim = this.t + .15; while (this.s <= this.n * 16 && this.s * this.paso < lim) this.toca(this.s++); }
  /* en directo la canción se apunta con más antelación, sin esperar a la imagen: así un tirón no la corta */
  adelanta(lim) { while (this.s <= this.n * 16 && this.s * this.paso < lim) this.toca(this.s++); }
  /* desde t no suena nada de lo que ya estaba apuntado */
  corta(t) { this.kk = (this.kk || []).filter(x => x < t); this.sink({ t, k: 'b', b: 'corta' }); }
  toca(s) {
    const T = this.tema, t = s * this.paso, b = Math.floor(s / 16), q = s % 16, beat = q % 4 === 0, d = this.paso; this.gan = 1; if (b >= this.n) return this.remate(t);
    const c = this.plan[b], prev = this.plan[b - 1], sig = this.plan[b + 1], drop = c === 'D' || c === 'E', E = c === 'E', nuevo = q === 0 && c !== prev, fin = b === this.n - 1, golpe = s > 0 && s % Math.round(this.pu / this.paso) === 0, B = b - (drop ? this.plan.indexOf(c) : 0), callar = (c === 'b' && sig !== 'b') && q >= 12, fill = drop && !fin && B % 4 === 3 && q >= 12, on = (p, i = q) => p[i] === 'x';
    this.gan = drop ? 1 : c === 'b' ? (sig === 'b' ? .5 : .66) : .48;      // lo de antes suena más bajo para que el drop pegue de verdad
    if (golpe && !fin) this.ac(t, 'metal', drop ? .5 : c === 'b' ? .62 : .72);
    const ch = this.ac3(b);
    if (nuevo) {
      if (drop) { this.ac(t, 'crash', .7); this.ac(t, 'bomba', .95); this.ac(t, 'f', 18000, { w: .004 }); }
      else if (c === 'i') this.ac(t, 'f', 900, { w: .01 }); else if (c === 'r') { this.ac(t, 'crash', .3); this.ac(t, 'f', 2200, { w: .05 }); }
      else { const L = 2 * this.bar - (this.spb); this.ac(t, 'sube', .5, { r: 4 / L }); this.ac(t, 'f', 9000, { w: L * .45 }); }
    }
    if (fin && q === 0) this.ac(t, 'sube', .5, { r: 4 / this.bar });
    /* batería */
    if (drop) {
      if (!fin || q < 8) { if (on(T.k)) this.ac(t, T.kick, 1); if (on(T.c) && !fill) this.ac(t, T.sn ? 'snare' : 'clap', .85); if (on(T.h)) this.ac(t, 'hat', q % 4 === 2 ? .6 : .38, { p: .18 }); if (on(T.o)) this.ac(t, 'open', .55, { p: -.12 }); if (E && q % 2) this.ac(t, 'hat', .11, { p: -.3 }); }
      if (fill || (fin && q >= 4)) this.ac(t, 'snare', fin ? .2 + q * .03 : .32 + (q - 12) * .09);
    } else if (c === 'b') {
      const u = sig !== 'b'; if (!callar) { if (beat) this.ac(t, T.kick, .8); if (u || q % 2 === 0 && (q >= 8 || beat)) this.ac(t, 'snare', (u ? .26 : .16) + q * .013); }
    } else { if (beat) this.ac(t, T.kick, .85); if (q % 4 === 2) this.ac(t, 'hat', .2, { p: .15 }); if (c === 'i' && b % 2 && q % 8 === 4) this.ac(t, 'clap', .3); }
    /* bajo */
    if (drop && !(fin && q >= 8)) { const x = T.b[q]; if (x !== '.' && x !== '-') { let m = this.gr(T.pr[b % 4]) + (T.bo || 0); const lo = 28 + (T.bo || 0); while (m > lo + 11) m -= 12; while (m < lo) m += 12; m += { 0: 0, 1: 1, 3: 3, 5: 7, 7: 12 }[x]; let l = 1; while (T.b[q + l] === '-') l++; this.ac(t, T.bi, VB[T.bi], { m, d: d * (l + (T.bi === 'sub' ? 3 : .7)) }); } }
    /* retumbe grave que rueda entre bombos */
    if (drop && !(fin && q >= 8) && q % 4) { let m = this.gr(T.pr[b % 4]); while (m > 39) m -= 12; while (m < 28) m += 12; this.ac(t, 'rumble', [0, .2, .3, .34][q % 4], { m }); }
    /* acordes */
    if (drop) { if (on(T.st)) ch.forEach((m, i) => this.ac(t, 'stab', .17, { m, d: d * 1.6, p: (i - 1) * .3 })); if (q === 0) ch.forEach(m => this.ac(t, 'lead', .075, { m, d: this.bar * .96 })); }
    else if (!callar) { if (c === 'r' ? q === 0 : c === 'b' ? q % 4 === 2 : on('x..x..x...x..x..')) ch.forEach((m, i) => this.ac(t, c === 'r' ? 'lead' : 'stab', c === 'r' ? .12 : .17, { m, d: c === 'r' ? this.bar * .95 : d * 1.6, p: (i - 1) * .3 })); }
    /* melodía: entera en los drops; antes sólo se insinúa */
    const M = T.m[b % 4], x = M[q]; if (x !== '.' && x !== '-' && !callar && !(fin && q >= 12)) {
      let l = 1; while (M[q + l] === '-') l++; const m = this.gr(parseInt(x, 16)) + T.mo, D = d * (l + (M[q + l] === '.' ? .6 : -.12)), v = VL[T.li];
      if (drop) { this.ac(t, T.li, v, { m, d: D }); this.ac(t, 'lead', E ? .13 : .07, { m: m + 12, d: D }); }
      else { this.ac(t, 'pluck', c === 'i' ? .3 : .36, { m, d: d * 3 }); this.ac(t + d * 3, 'pluck', .1, { m, d: d * 3, p: .5 }); }
    }
    if (T.arp && (drop || c === 'r')) { const y = [0, 1, 2, 1, 2, 0, 1, 2][s % 8]; this.ac(t, 'pluck', drop ? .13 : .1, { m: ch[y] + 12 + (s % 16 > 11 ? 12 : 0), d: d * 1.5, p: q % 2 ? .45 : -.45 }); }
  }
  remate(t) { this.ac(t, 'f', 18000, { w: .004 }); this.ac(t, 'metal', .7); this.ac(t, this.tema.kick, 1); this.ac(t, 'crash', .6); this.ac(t, 'bomba', 1); this.ac3(0, 0).forEach(m => this.ac(t, 'lead', .16, { m, d: 1.1, rl: .4 })); }
}
/* la canción de las prensas de scenes12.js: en vez de un bombo fijo, golpes sueltos y a contratiempo con mucho aire, y un bajo que
   sigue rugiendo entre uno y otro. `golpes` dice en qué segundo cae cada uno (k: 1 normal, 2 gordo, 3 el último) y la escena los clava */
const GOLPES = ['X.......X...x...', 'X....x..X.......', 'X.......X...x...', 'X...X...X.x.x...'];
class Machaca extends Ritmo {
  constructor(rng, sink, o) {
    super(rng, sink, o); const n = this.n = o.dur ? Math.max(7, Math.round((o.dur - 2.3) / this.bar)) : Math.round(23 / this.bar), d = Math.ceil((n - 4) / 2 - .5);
    this.plan = n < 11 ? 'i' + 'D'.repeat(n - 1) : 'ii' + 'D'.repeat(d) + 'bb' + 'E'.repeat(n - 4 - d); this.fin = n * this.bar; this.drops = [...this.plan].flatMap((c, i) => /[DE]/.test(c) && c !== this.plan[i - 1] ? [i * this.bar] : []); this.golpes = []; this.en = {};
    const G = this.tema.g || GOLPES; for (let b = 0; b < n; b++) { const c = this.plan[b], p = c === 'b' ? (this.plan[b + 1] === 'b' ? 'X.......X.......' : 'X...X...xx......') : G[(b - Math.max(0, this.plan.indexOf(c))) % 4]; for (let q = 0; q < 16; q++) { if (p[q] === '.' || b + q === 0 || (c === 'i' && p[q] !== 'X') || (q > 9 && (b === n - 1 || (c === 'i' && this.plan[b + 1] !== 'i')))) continue; const g = { t: (b * 16 + q) * this.paso, k: p[q] === 'X' ? 2 : 1 }; this.golpes.push(g); this.en[b * 16 + q] = g; } }
    this.golpes.push({ t: this.fin, k: 3 });
  }
  toca(s) {
    const T = this.tema, t = s * this.paso, b = Math.floor(s / 16), q = s % 16, d = this.paso; this.gan = 1; if (b >= this.n) return this.remate(t);
    const c = this.plan[b], sig = this.plan[b + 1], D = c === 'D' || c === 'E', E = c === 'E', nuevo = q === 0 && c !== this.plan[b - 1], g = this.en[s], fin = b === this.n - 1, calla = q >= 12 && (fin || (!D && /[DE]/.test(sig)));      // justo antes de cada drop, silencio
    this.gan = D ? 1 : .62;
    if (nuevo) { if (D) { this.ac(t, 'f', 18000, { w: .004 }); this.ac(t, 'bomba', .9); this.ac(t, 'crash', .6); } else if (c === 'i') this.ac(t, 'f', 420, { w: .01 }); else { this.ac(t, 'f', 700, { w: .03 }); this.ac(t + .1, 'f', 5000, { w: this.bar * .8 }); this.ac(t, 'sube', .5, { r: 4 / (1.75 * this.bar) }); } }
    if (g) { this.ac(t, T.kick, g.k > 1 ? 1 : .88); this.ac(t, 'metal', g.k > 1 ? .6 : .4); if (g.k > 1 && D && (E || q === 0)) this.ac(t, 'misil', E ? .5 : .4); }
    if (calla) { if (q === 12) this.ac(t, 'f', 200, { w: .02 }); return; }
    if (D) { if (q === 8 && !g) this.ac(t, 'snare', .8); if (T.h[q] === 'x') this.ac(t, 'hat', .42, { p: .18 }); if (E && T.o[q] === 'x') this.ac(t, 'open', .4, { p: -.12 }); }
    /* el bajo no para */
    const x = T.b[q]; if (x !== '.' && x !== '-') { let m = this.gr(T.pr[b % 4]), l = 1; while (m > 39) m -= 12; while (m < 28) m += 12; m += { 0: 0, 1: 1, 3: 3, 5: 7, 7: 12 }[x]; while (T.b[q + l] === '-') l++; this.ac(t, T.bi, VB[T.bi] * (D ? 1.25 : 1.1), { m, d: d * (l - .15) }); }
    /* la melodía entra en los drops: en el primero, uno de cada dos compases */
    const M = T.m[b % 4], y = M[q]; if (D && y !== '.' && y !== '-' && (E || b % 2)) { let l = 1; while (M[q + l] === '-') l++; this.ac(t, T.li, VL[T.li] * (E ? .95 : .8), { m: this.gr(parseInt(y, 16)) + T.mo, d: d * (l - .15) }); }
  }
}
/* canción que dura lo que haga falta: dos compases de subida, drop, un respiro y otro drop, y sigue variando */
function planLargo(m) { const D = 'D'.repeat(8), E = 'E'.repeat(8), P = m.plan = 'bb' + D + 'rbb' + E + 'bb' + D + 'bb' + E + E + D + E + D + E; m.n = P.length; m.fin = m.n * m.bar; m.drops = [...P].flatMap((c, i) => /[DE]/.test(c) && !/[DE]/.test(P[i - 1]) ? [i * m.bar] : []); }
/* para los modos que no van al compás: una canción de gimnasio de principio a fin y nada más; los golpes de las bolas no
   suenan y es la imagen la que late con el bombo. Al acabar la animación, la canción remata en ese instante.
   vel: velocidad de la tirada; el ritmo se compensa para que la canción vaya siempre a su paso */
class Fondo extends Score {
  constructor(rng, sink, { tema, pitch, vel }) {
    super(rng, () => { }, { pad: false }); this.tema = tema; this.vel = 1;
    const m = this.mu = new Ritmo(rng, e => { const v = this.vel; if (v !== 1) { e = { ...e }; if (e.d) e.d /= v; if (e.w) e.w /= v; if (e.b === 'sube') e.r *= v; } sink(e); }, { tema, pitch }); this.paso(vel || 1); planLargo(m);
  }
  out() { return true; } fx() { } late(t) { return this.mu.latido(t); }
  paso(v) { const m = this.mu, k = v / this.vel; this.vel = v; m.spb *= k; m.paso *= k; m.bar *= k; m.pu *= k; }
  /* duración de un pulso para la escena que quiera ir a compás; la canción pasa a seguir el reloj de la animación */
  pulso() { this.paso(1); planLargo(this.mu); return this.mu.spb; }
  /* en qué segundos suena cada nota de la melodía; donde calla un pulso entero cuenta el bombo, y antes de cada drop hay un silencio */
  notas() {
    const { plan, tema: T, paso } = this.mu, l = [0]; for (let b = 0; b < plan.length; b++) { const c = plan[b], M = T.m[b % 4], on = q => q >= 0 && q < 16 && M[q] !== '.' && M[q] !== '-'; for (let q = b ? 0 : 1; q < 16; q++) if (!(c === 'b' && plan[b + 1] !== 'b' && q >= 12) && (on(q) || (q % 4 === 0 && !on(q - 1) && !on(q + 1)))) l.push((b * 16 + q) * paso); }
    return l;
  }
  pad() {
    const m = this.mu, lim = this.t + .04; m.t = this.t;
    if (this.fT !== undefined && m.s > 1e8 && this.sigue && this.t - this.fT > 1.2 * m.bar) { const b = Math.ceil(this.t / m.bar); m.plan = m.plan.slice(0, b).padEnd(b, 'E') + 'r'.repeat(40); m.n = m.plan.length; m.s = b * 16; }      // si la escena avisa de que sigue un buen rato tras el final, vuelve suave
    while (m.s <= m.n * 16 && m.s * m.paso < lim) m.toca(m.s++);
  }
  finale() { if (this.fT !== undefined) return; this.fT = this.t; const m = this.mu; m.s = 1e9; m.gan = 1; m.corta(this.t); m.remate(this.t); }
  adelanta(lim) { this.mu.adelanta(lim); }
}
/* tema de una tirada: k = 0 al azar según la semilla, o el número k. viejas: semillas de favoritas guardadas cuando
   sólo había diez canciones (con signo menos, cuarenta), que siguen con la suya. duro: sólo las de hardcore */
const viejas = new Set();
function temaDe(seed, k, duro) { return TEMAS[k - 1] || new RNG(seed ^ 0x3c6ef372).pick(duro ? TEMAS.filter(x => x.g) : viejas.has(seed) ? TEMAS.slice(0, 10) : viejas.has(-seed) ? TEMAS.slice(0, 40) : TEMAS); }

/* cómo toca Player todo esto: batería directa; lo demás pasa por un filtro y se agacha con cada bombo */
Player.prototype.beat = function (e, w) {
  if (e.b === 'corta') return this.corta(w); const w0 = w, c = this.ctx, G = v => { const g = c.createGain(); g.gain.value = v; return g; }; w = Math.max(w - .012, c.currentTime);      // el limitador retrasa un pelín: se adelanta lo mismo
 
  if (!this.mb) { this.mb = G(.5); this.mb.connect(this.k.out); this.du = G(1); this.mf = c.createBiquadFilter(); this.mf.type = 'lowpass'; this.mf.Q.value = .8; this.mf.frequency.value = 900; const s = G(.16), eq = c.createBiquadFilter(), sube = G(2.1); eq.type = 'highshelf'; eq.frequency.value = 2200; eq.gain.value = 4; this.mf.connect(eq); eq.connect(sube); sube.connect(this.du); this.du.connect(this.mb); this.du.connect(s); s.connect(this.k.send); }
  if (e.b === 'f') { this.mf.frequency.setTargetAtTime(e.v, w, e.w); return; }
  const ton = TON[e.b], [b, r] = ton ? tono(e.b, e.m) : [percu(e.b), e.r || 1], s = c.createBufferSource(), g = G(e.v); s.buffer = b; s.playbackRate.value = r; s.connect(g); let o = g;
  if (e.p && c.createStereoPanner) { o = c.createStereoPanner(); o.pan.value = e.p; g.connect(o); } o.connect(ton ? this.mf : this.mb); s.start(w); let f = w + b.duration / r;
  if (e.d && w + e.d < f) { const k = e.rl || .025; g.gain.setTargetAtTime(0, w + e.d, k); f = Math.min(f, w + e.d + k * 7); s.stop(f); }
  if (e.b === 'kick' || e.b === 'hard' || e.b === 'tek' || e.b === 'gaba') { const d = this.du.gain; d.setTargetAtTime(lerp(1, .16, clamp(e.v)), w, .005); d.setTargetAtTime(1, w + .085, .075); }
  s._w = w0; this.live.add(s); s.onended = () => { this.live.delete(s); g.disconnect(); if (o !== g) o.disconnect(); };
};
/* quita lo apuntado desde w en adelante; lo que ya está sonando se deja terminar */
Player.prototype.corta = function (w) {
  for (const s of this.live) if (s._w >= w - .001) { try { s.stop(0); } catch (e) { } s.disconnect(); this.live.delete(s); }
  if (this.mb) { this.du.gain.cancelScheduledValues(w); this.du.gain.setTargetAtTime(1, w, .05); this.mf.frequency.cancelScheduledValues(w); }
};
