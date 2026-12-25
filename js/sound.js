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
  /* relax: arena cortada, chorro de agua, pieza que encaja, pintura removida y tela que cae */
  corte(v) { const n = .34 * SR | 0, z = noise(n, 110 + v), r = new RNG(120 + v), o = new Float32Array(n); let l = 0, b = 0, k = 0, a = 0; for (let i = 0; i < n; i++) { const t = i / n; if (k-- <= 0) { k = r.i(30, 260); a = r.r(.15, 1); } a *= .994; const f = .16 + .1 * v / 3; l += f * b; const h = z[i] - l - .9 * b; b += f * h; o[i] = (b * .8 + (z[i] - l) * .3) * (a * 1.1 + .12) * Math.sin(PI * Math.pow(t, .6)) * .8; } return o; },
  agua(v) { const n = .3 * SR | 0, z = noise(n, 130 + v), o = new Float32Array(n); let l = 0, m = 0; for (let i = 0; i < n; i++) { const t = i / n; l += (z[i] - l) * .55; m += (l - m) * .09; o[i] = (l - m) * Math.sin(PI * t) ** 2 * .34; } return o; },
  clic(v) { const n = .16 * SR | 0, z = noise(n, 140 + v), o = new Float32Array(n); for (let i = 0; i < n; i++) { const t = i / SR; o[i] = (Math.sin(TAU * (620 + v * 70) * t) * .6 * Math.exp(-t * 55) + Math.sin(TAU * (1730 + v * 90) * t) * .3 * Math.exp(-t * 95) + z[i] * .4 * Math.exp(-t * 420)) * Math.min(1, i / 10); } return o; },
  plas(v) { const n = .3 * SR | 0, z = noise(n, 150 + v), o = new Float32Array(n); let l = 0, b = 0, ph = 0; for (let i = 0; i < n; i++) { const t = i / n, f = .03 + .07 * Math.sin(PI * t); l += f * b; const h = z[i] - l - .35 * b; b += f * h; ph += TAU * (150 + v * 25 + 190 * t * t) / SR; o[i] = (b * .30 + Math.sin(ph) * .32) * Math.sin(PI * t) ** 1.5; } return o; },
  tela() { const n = .8 * SR | 0, z = noise(n, 160), o = new Float32Array(n); let l = 0, m = 0; for (let i = 0; i < n; i++) { const t = i / n; l += (z[i] - l) * .22; m += (l - m) * .03; o[i] = (l - m) * Math.sin(PI * Math.sqrt(t)) ** 2 * .8; } return o; },
  carga() { const n = .62 * SR | 0, o = new Float32Array(n); let ph = 0; for (let i = 0; i < n; i++) { const t = i / n; ph += TAU * (180 + 620 * t * t) / SR; o[i] = (Math.sin(ph) + .3 * Math.sin(ph * 3)) * .4 * Math.sin(PI * Math.min(1, t * 1.04)) * (.6 + .4 * Math.sin(t * 90)); } return o; },
};
const FXN = { punch: 3, clang: 3, zap: 2, blast: 2, shatter: 3, pop: 4, bloop: 3, tick: 3, corte: 3, agua: 3, clic: 3, plas: 3 };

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
  out(m, v, pan) { const q = this.q; if (!q) this.q = { t: this.t, m, v, p: pan }; else if (v > q.v) { q.m = m; q.v = v; q.p = pan; } return true; }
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
  fx(n, v = .6, pan = 0, r = 1) {
    const f = { n, v, p: pan, r }; if (n === 'boom' || n === 'snap') return this.emite(f, .8);
    if (n === 'riser' || n === 'whoosh') { if (this.t - this.lgT > 1) { this.lgT = this.t; this.emite(f, .6); } return; }
    if (!this.qf || (n === 'shatter') > (this.qf.n === 'shatter') || (n === this.qf.n && v > this.qf.v)) this.qf = f;
  }
  /* colchón de fondo: crece con la tensión de la escena */
  pad(l) { this.suelta(); if (this.noPad || this.song) return; const i = Math.floor(this.t / this.bar); if (i !== this.ci || Math.abs(l - this.lvl) > .06 || this.t - this.padT > 1) { this.ci = i; this.lvl = l; this.padT = this.t; this.sink({ t: this.t, k: 'p', l, c: this.chord().map(x => x + this.root + 12) }); } }
  finale(v = 1) {
    if (this.fT === this.t) return; this.fT = this.t; this.q = this.qf = null; this.finT = this.t + .5;    // un solo acorde aunque se pida dos veces a la vez
    const s = this.song, mn = s ? (s.r === undefined ? 0 : s.m) : this.sc[1] === 3, c = s ? [0, mn ? 3 : 4, 7, 12] : this.ch[0], r = s ? 36 + mod((s.r ?? s[s.length - 1]) + this.pitch0, 12) : this.root; this.fx('boom', v, 0, 1); if (!this.noPad) this.sink({ t: this.t, k: 'p', l: 0, c: c.map(x => x + r + 12) });
    [0, 7, 12, 16 - (mn ? 1 : 0), 24].forEach((x, i) => this.sink({ t: this.t + i * .06, c: i, k: 'n', m: r + 12 + x, v: .62 * v, p: (i % 2 ? .4 : -.4), ins: this.ins }));
  }
}

/* ---------- reproductor ---------- */
class Player {
  constructor(ctx, dest, o = {}) {
    this.ctx = ctx; this.own = o.own || null; this.ownMode = o.ownMode || 'golpe'; this.pos = 0; this.pT = -9; const G = v => { const g = ctx.createGain(); g.gain.value = v; return g; };
    this.k = Player.chain(ctx, dest); this.out = this.k.out; this.bus = G(.9); this.bus.connect(this.k.inp);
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
  static warm(order) { try { const w = new Worker('js/warm.js?v=12'); w.onmessage = ({ data: [k, a, b, r] }) => { if (k === 'fin') w.terminate(); else if (k === 'ir') Player.ir(r, [a, b]); else Player.buf(k, () => b ? [a, b] : a); }; w.onerror = () => w.terminate(); w.postMessage(order); } catch (e) { } }
  play(b, when, rate, vol, pan) {
    const c = this.ctx, s = c.createBufferSource(), g = c.createGain(); s.buffer = b; s.playbackRate.value = rate; g.gain.value = vol; s.connect(g);
    if (pan && c.createStereoPanner) { const p = c.createStereoPanner(); p.pan.value = pan; g.connect(p); p.connect(this.bus); } else g.connect(this.bus);
    s.start(when); this.live.add(s); s.onended = () => { this.live.delete(s); g.disconnect(); }; return g;
  }
  /* como el pedal del piano: al sonar una nota, la anterior se va y las de antes se apagan. Las de un acorde (c) se dejan */
  apaga(g, when, c) { const l = this.nn || (this.nn = []); if (!c) { l.forEach((x, i) => x.gain.setTargetAtTime(0, when + .01, i === l.length - 1 ? .22 : .09)); this.nn = l.slice(-1); } this.nn.push(g); }
  ev(e, when) {
    if (e.k === 'b') return this.beat(e, when); if (e.k === 'n' && this.own) return this.mine(e, when);
    if (e.k === 'n') { const [b, r] = Player.note(e.ins, e.m); this.apaga(this.play(b, when, r, e.v * .5 * (e.m < 55 ? 1.15 : e.m > 80 ? .75 : 1), e.p), when, e.c); }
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
  stop(t = this.ctx.currentTime, fade = .25) { this.bus.gain.setTargetAtTime(0, t, fade / 3); if (this.mb) this.mb.gain.setTargetAtTime(0, t, fade / 3); const os = this.os, lv = [...this.live]; this.os = []; for (const o of os) o.stop(t + fade * 2); for (const s of lv) try { s.stop(t + fade * 2); } catch (e) { } setTimeout(() => { try { this.bus.disconnect(); if (this.mb) { this.mb.disconnect(); this.du.disconnect(); } } catch (e) { } }, fade * 4000); }
}
