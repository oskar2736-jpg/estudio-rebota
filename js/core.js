/* core.js: azar con semilla, matemáticas, color en OKLab y paletas.
   Todo el azar de una animación sale de su semilla, así se puede repetir idéntica. */
'use strict';

const TAU = Math.PI * 2, PI = Math.PI;
const W = 1080, H = 1920;              // lienzo lógico 9:16, origen en el centro
const DT = 1 / 120;                    // paso fijo de la simulación

const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
const lerp = (a, b, t) => a + (b - a) * t;
const smooth = (a, b, v) => { v = clamp((v - a) / (b - a)); return v * v * (3 - 2 * v); };
const mod = (a, n) => ((a % n) + n) % n;
const angDiff = (a, b) => mod(a - b + PI, TAU) - PI;
const easeOut = t => 1 - Math.pow(1 - clamp(t), 3);
const easeIn = t => Math.pow(clamp(t), 3);
const easeIO = t => { t = clamp(t); return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
const backOut = t => { t = clamp(t); const c = 1.70158; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); };
const elasticOut = t => { t = clamp(t); return t === 0 || t === 1 ? t : Math.pow(2, -10 * t) * Math.sin((t * 10 - .75) * TAU / 3) + 1; };

/* ---------- azar ---------- */
class RNG {
  constructor(seed) {
    let s = seed >>> 0;
    const sm = () => { s = (s + 0x9e3779b9) >>> 0; let z = s; z = Math.imul(z ^ (z >>> 16), 0x21f0aaad); z = Math.imul(z ^ (z >>> 15), 0x735a2d97); return (z ^ (z >>> 15)) >>> 0; };
    this.a = sm(); this.b = sm(); this.c = sm(); this.d = sm();
    for (let i = 0; i < 12; i++) this.n();
  }
  n() {
    let { a, b, c, d } = this;
    const t = (a + b + d) | 0;
    this.d = (d + 1) | 0; this.a = b ^ (b >>> 9); this.b = (c + (c << 3)) | 0;
    this.c = ((c << 21) | (c >>> 11)); this.c = (this.c + t) | 0;
    return (t >>> 0) / 4294967296;
  }
  r(a = 1, b) { return b === undefined ? this.n() * a : a + (b - a) * this.n(); }
  i(a, b) { return Math.floor(this.r(a, b + 1)); }
  pick(l) { return l[Math.floor(this.n() * l.length)]; }
  sign() { return this.n() < .5 ? -1 : 1; }
  chance(p) { return this.n() < p; }
  g() { return Math.sqrt(-2 * Math.log(1 - this.n())) * Math.cos(TAU * this.n()); }
  shuffle(l) { for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(this.n() * (i + 1)); const t = l[i]; l[i] = l[j]; l[j] = t; } return l; }
}

/* ---------- color ---------- */
const s2l = c => c <= .04045 ? c / 12.92 : Math.pow((c + .055) / 1.055, 2.4);
const l2s = c => c <= .0031308 ? c * 12.92 : 1.055 * Math.pow(c, 1 / 2.4) - .055;
const hex = h => { const n = parseInt(h.slice(1), 16); return [s2l((n >> 16 & 255) / 255), s2l((n >> 8 & 255) / 255), s2l((n & 255) / 255)]; };
const toCss = c => 'rgb(' + c.map(v => Math.round(clamp(l2s(clamp(v))) * 255)).join(',') + ')';
function toLab(c) {
  const l = Math.cbrt(.4122214708 * c[0] + .5363325363 * c[1] + .0514459929 * c[2]),
    m = Math.cbrt(.2119034982 * c[0] + .6806995451 * c[1] + .1073969566 * c[2]),
    s = Math.cbrt(.0883024619 * c[0] + .2817188376 * c[1] + .6299787005 * c[2]);
  return [.2104542553 * l + .793617785 * m - .0040720468 * s, 1.9779984951 * l - 2.428592205 * m + .4505937099 * s, .0259040371 * l + .7827717662 * m - .808675766 * s];
}
function fromLab(o) {
  const l = Math.pow(o[0] + .3963377774 * o[1] + .2158037573 * o[2], 3),
    m = Math.pow(o[0] - .1055613458 * o[1] - .0638541728 * o[2], 3),
    s = Math.pow(o[0] - .0894841775 * o[1] - 1.291485548 * o[2], 3);
  return [Math.max(0, 4.0767416621 * l - 3.3077115913 * m + .2309699292 * s),
  Math.max(0, -1.2684380046 * l + 2.6097574011 * m - .3413193965 * s),
  Math.max(0, -.0041960863 * l - .7034186147 * m + 1.707614701 * s)];
}
const lch = (L, C, h) => fromLab([L, C * Math.cos(h * TAU), C * Math.sin(h * TAU)]);
const mix = (a, b, t) => { const p = toLab(a), q = toLab(b); return fromLab([lerp(p[0], q[0], t), lerp(p[1], q[1], t), lerp(p[2], q[2], t)]); };
/* mezcla que conserva la viveza: gira el tono en vez de pasar por gris */
const vivid = (p, q, t) => {
  const c1 = Math.hypot(p[1], p[2]), c2 = Math.hypot(q[1], q[2]), L = lerp(p[0], q[0], t); if (c1 < .055 || c2 < .055) return fromLab([L, lerp(p[1], q[1], t), lerp(p[2], q[2], t)]);
  const h1 = Math.atan2(p[2], p[1]), h = h1 + angDiff(Math.atan2(q[2], q[1]), h1) * t, C = lerp(c1, c2, t); return fromLab([L, C * Math.cos(h), C * Math.sin(h)]);
};
const mul = (c, k) => [c[0] * k, c[1] * k, c[2] * k];
const mixL = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];

/* degradado precalculado: .at(t) de 0 a 1, .cy(t) da la vuelta sin salto */
class Ramp {
  constructor(stops) {
    const N = this.N = 512, L = stops.map(toLab), k = L.length;
    const f = (u, n) => { const x = u * n, i = Math.min(Math.floor(x), n - 1), t = x - i, a = L[i % k], b = L[(i + 1) % k]; return vivid(a, b, t); };
    this.o = []; this.c = [];
    for (let i = 0; i < N; i++) { this.o.push(f(i / (N - 1), k - 1)); this.c.push(f(i / N, k)); }
  }
  at(t) { return this.o[clamp(t * this.N | 0, 0, this.N - 1)]; }
  cy(t) { return this.c[(t - Math.floor(t)) * this.N | 0]; }
}

/* ---------- ambientes ----------
   k: oscuro 'd', color pleno 'm', claro 'l' · bg: centro y borde · s: paleta · ink: líneas */
const LOOKS = [
  { k: 'd', bg: ['#1d2338', '#0f1220'], s: ['#ff4d6d', '#ff8c42', '#ffd166', '#4ce0b3', '#38a3ff'], ink: '#eef1ff' },
  { k: 'd', bg: ['#2c1530', '#180b1c'], s: ['#ff2e63', '#ff6b35', '#ffb347', '#ffe8b0'], ink: '#ffe9dc' },
  { k: 'd', bg: ['#0c2639', '#071623'], s: ['#f2fdff', '#86e3ff', '#2aa9ff', '#2f5dff', '#8d7dff'], ink: '#e2f6ff' },
  { k: 'd', bg: ['#0b2726', '#07191a'], s: ['#fbffb1', '#a4f06c', '#2ed38a', '#0fa3a3', '#1173b8'], ink: '#e9ffef' },
  { k: 'd', bg: ['#27112f', '#17091d'], s: ['#ffd7ea', '#ff72b1', '#d93df0', '#7c43ff', '#3f66ff'], ink: '#ffeaf8' },
  { k: 'd', bg: ['#111c32', '#0a101f'], s: ['#c4ffa0', '#39f2ae', '#1fc4ec', '#6b7cff', '#d66cff'], ink: '#eafff6' },
  { k: 'd', bg: ['#1b1b21', '#0f0f13'], s: ['#ff5470', '#ffa23a', '#ffe14d', '#4be38a', '#37b9ff', '#a274ff'], ink: '#ffffff' },
  { k: 'd', bg: ['#291d10', '#180f07'], s: ['#fff4cf', '#ffd25e', '#ff9330', '#f0502b', '#a81e42'], ink: '#fff2da' },
  { k: 'd', bg: ['#1e2026', '#111216'], s: ['#ffffff', '#d4d8e2', '#8f98aa', '#ff3b3b'], ink: '#ffffff' },
  { k: 'm', bg: ['#2b4de0', '#1c36b8'], s: ['#ffffff', '#ffd43a', '#ff7a6b', '#7ff2d6', '#c3d0ff'], ink: '#ffffff' },
  { k: 'm', bg: ['#0c7a78', '#075856'], s: ['#ffeccb', '#ffbf4d', '#ff7a63', '#c9f9e6', '#ffffff'], ink: '#fff6e5' },
  { k: 'm', bg: ['#f0503a', '#d43c28'], s: ['#fff5e6', '#ffd45e', '#3b1d4f', '#ffb3a3', '#8ce8da'], ink: '#fff3e6' },
  { k: 'm', bg: ['#5b2a91', '#43196f'], s: ['#ffe066', '#ff8fab', '#ffffff', '#6ff0d0', '#ff7b54'], ink: '#fff1ff' },
  { k: 'l', bg: ['#fffaf0', '#f3e8d5'], s: ['#e5482d', '#f59f1b', '#1f9e8f', '#2457a6', '#a8336f'], ink: '#2a241c' },
  { k: 'l', bg: ['#fff0f2', '#fbd5dd'], s: ['#d81e41', '#ff6a3d', '#ff96b0', '#7d2a5e', '#2b2560'], ink: '#4d1733' },
  { k: 'l', bg: ['#e9f7ff', '#bfe3f8'], s: ['#ff5f42', '#ffb92e', '#2b74f0', '#10316f', '#22b3a6'], ink: '#123262' },
  { k: 'l', bg: ['#eafaf0', '#c5ecd6'], s: ['#0a6b4c', '#12a150', '#f7a928', '#ef5a4f', '#125a7a'], ink: '#0b3a2a' },
  { k: 'l', bg: ['#fff7d1', '#ffe48a'], s: ['#ff4e2b', '#ff2a68', '#0aa39c', '#1d4fe0', '#27201c'], ink: '#2d2611' },
  /* n: las que no son neón: tierras, atardeceres, retro, pasteles… Siempre al final: las guardadas van por número */
  { n: 1, k: 'd', bg: ['#3a2a24', '#261a16'], s: ['#e07a5f', '#f2cc8f', '#81b29a', '#f4f1de', '#d98c5f'], ink: '#f8ecdc' },
  { n: 1, k: 'd', bg: ['#3a1a26', '#26101a'], s: ['#f4d6cc', '#e8a0a0', '#cf5f74', '#f0b67f', '#fff1e6'], ink: '#fbe6e0' },
  { n: 1, k: 'd', bg: ['#351e28', '#22121a'], s: ['#ff5c34', '#d7efff', '#aeb8a0', '#e9e07a', '#f3a58c'], ink: '#eef4f8' },
  { n: 1, k: 'd', bg: ['#24332a', '#17221b'], s: ['#dad7cd', '#a3b18a', '#e9c46a', '#d08a4a', '#f1e9d2'], ink: '#eef0e2' },
  { n: 1, k: 'd', bg: ['#33261e', '#211711'], s: ['#f5e6d3', '#d9b08c', '#c08457', '#e8c9a0', '#8fa69a'], ink: '#f7eadb' },
  { n: 1, k: 'd', bg: ['#1f2a44', '#141b2e'], s: ['#f7b267', '#f79d65', '#f4845f', '#f25c54', '#ffe0b5'], ink: '#fbeedd' },
  { n: 1, k: 'd', bg: ['#264653', '#1a323c'], s: ['#46b8a7', '#e9c46a', '#f4a261', '#e76f51', '#f6ead0'], ink: '#f4efe0' },
  { n: 1, k: 'm', bg: ['#7d9a7f', '#647f67'], s: ['#fff7e6', '#f7d488', '#7a3b2e', '#f6b9a0', '#2f4336'], ink: '#fffaf0' },
  { n: 1, k: 'm', bg: ['#c4694a', '#a8523a'], s: ['#fff1dc', '#f6c77d', '#5a2a27', '#f7c9b4', '#c3dabf'], ink: '#fff4e6' },
  { n: 1, k: 'm', bg: ['#8e6a8f', '#745376'], s: ['#ffe9d6', '#f9c784', '#4a2545', '#f7b3c2', '#cfe3dc'], ink: '#fff2ea' },
  { n: 1, k: 'm', bg: ['#d99a2b', '#bd7f1b'], s: ['#fff3d6', '#7b2d26', '#b5342f', '#2f5d62', '#fbe3b0'], ink: '#fff8e6' },
  { n: 1, k: 'm', bg: ['#3d6b7d', '#2e5363'], s: ['#fbe8d3', '#f3a683', '#f7d794', '#ef8a70', '#cfe8ef'], ink: '#fbf3e8' },
  { n: 1, k: 'l', bg: ['#fdf6f0', '#f3e4e6'], s: ['#e58fa5', '#8fb8de', '#b39ddb', '#f2a97e', '#7fbfa4'], ink: '#4a3f55' },
  { n: 1, k: 'l', bg: ['#f6ede0', '#e6d5bf'], s: ['#c65d3b', '#7a8b5c', '#d99a3d', '#8a4b38', '#4f6d6a'], ink: '#3b2a20' },
  { n: 1, k: 'l', bg: ['#f3ead7', '#dfd0b0'], s: ['#1f5f7a', '#3f97a8', '#e08e52', '#c9583f', '#2e4057'], ink: '#22384a' },
  { n: 1, k: 'l', bg: ['#fdeee9', '#f3cfca'], s: ['#8e1f3f', '#c9405f', '#e8837c', '#5b2a55', '#b96a8c'], ink: '#451a30' },
  { n: 1, k: 'l', bg: ['#faf0dc', '#ecd6ab'], s: ['#a63d2f', '#d9772b', '#d99a1f', '#6b7a3a', '#5a2e2a'], ink: '#3d2418' },
  { n: 1, k: 'l', bg: ['#e3f1fb', '#c3dcef'], s: ['#ff5c34', '#351e28', '#7f9160', '#4f7fae', '#c9853a'], ink: '#2b2733' },
  { n: 1, k: 'l', bg: ['#f7ecd0', '#ead7a4'], s: ['#d1495b', '#e09a2f', '#00798c', '#30638e', '#8a3b12'], ink: '#33281c' },
];

/* paleta propia: fondo y colores elegidos por la persona */
function ownLook(bg, s) { const c = hex(bg), q = toLab(c), k = q[0] < .45 ? 'd' : q[0] > .80 ? 'l' : 'm', h = v => '#' + v.map(x => Math.round(clamp(l2s(clamp(x))) * 255).toString(16).padStart(2, '0')).join(''); return { k, bg: [bg, h(fromLab([Math.max(0, q[0] - (k === 'l' ? .05 : .07)), q[1], q[2]]))], s, ink: k === 'l' ? h(fromLab([.28, q[1] * .8, q[2] * .8])) : h(fromLab([.97, q[1] * .15, q[2] * .15])) }; }

function makeLook(rng, kinds = 'dml', force) {
  const nu = rng.chance(.5), pk = rng.pick(LOOKS.filter(l => kinds.includes(l.k) && !!l.n === nu)), src = force === undefined || force === null ? pk : typeof force === 'object' ? force : LOOKS[force];
  const s = src.s.map(hex);
  if (rng.chance(.5)) s.reverse();
  const L = {
    k: src.k, id: LOOKS.indexOf(src), dark: src.k === 'd', light: src.k === 'l', mid: src.k === 'm',
    bg0: hex(src.bg[0]), bg1: hex(src.bg[1]), ink: hex(src.ink), stops: s, ramp: new Ramp(s),
    bloom: src.k === 'd' ? src.n ? .1 : .5 : src.k === 'm' ? .08 : 0,
    glow: src.k === 'd' ? src.n ? .35 : 1 : src.k === 'm' ? .35 : .22,
    shade: rng.pick([.9, .9, .6, .25]), spec: 0,
  };
  L.spec = L.shade > .5 ? rng.r(.15, .5) : 0;
  const cat = [...s]; for (const c of s) cat.push(mix(c, [1, 1, 1], src.k === 'l' ? .34 : .42)); L.cat = k => cat[mod(Math.round(k), cat.length)];   // colores sueltos, sin mezclar
  L.hole = mixL(L.bg1, L.bg0, .35);     // interior de aros y tubos
  { const q = toLab(L.bg0); L.pane = L.dark ? fromLab([q[0] + .045, q[1] * 1.25, q[2] * 1.25]) : [1, 1, 1]; L.paneA = L.dark ? .75 : L.light ? .5 : .07; }   // cristal del recipiente
  return L;
}
