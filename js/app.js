/* app.js: el estudio. Reproduce, repite, ajusta, guarda y exporta. */
'use strict';
{
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const el = (t, a = {}, ...k) => { const e = document.createElement(t); for (const [n, v] of Object.entries(a)) if (n.startsWith('on')) e.addEventListener(n.slice(2), v); else if (n === 'class') e.className = v; else if (v !== undefined && v !== null) e.setAttribute(n, v); for (const c of k.flat()) if (c != null) e.append(c); return e; };
const ico = n => { const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'), u = document.createElementNS('http://www.w3.org/2000/svg', 'use'); s.setAttribute('class', 'i'); u.setAttribute('href', '#' + n); s.append(u); return s; };
const mem = { get(k, d) { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch (e) { return d; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } } };
const rnd = () => crypto.getRandomValues(new Uint32Array(1))[0];
const num = (v, d = 1) => L(v.toFixed(d).replace('.', ','), v.toFixed(d));

/* ---------- configuración ---------- */
const DEF = { mode: 'azar', opt: {}, look: null, own: null, ball: null, tam: 1, glow: 1, trail: 0, parts: 1, shake: 1, vol: .8, ins: null, song: -4, gym: 0, solo: null, pitch: 0, ownMode: 'golpe', dur: 0, res: 1080, fps: 60, many: 1, chain: false, txt: true, fr: 0 };
const cfg = { ...structuredClone(DEF), ...mem.get('rebota.cfg', {}) }; if (cfg.mode !== 'azar' && !MODE[cfg.mode]) cfg.mode = 'azar'; if (cfg.song === -1) cfg.song = -4; cfg.opt = cfg.opt || {}; if (mem.get('rebota.piano', 0) < 2) { cfg.ins = null; cfg.song = 0; mem.set('rebota.piano', 2); mem.set('rebota.cfg', cfg); } if (mem.get('rebota.limpio', 0) < 2) { cfg.trail = 0; mem.set('rebota.limpio', 2); mem.set('rebota.cfg', cfg); mem.set('rebota.favs', mem.get('rebota.favs', []).map(f => f.c ? { ...f, c: { ...f.c, trail: 0 } } : f)); } if (!mem.get('rebota.relax3d', 0)) { for (const k in cfg.opt) if (MODE[k]?.relax || !MODE[k]) delete cfg.opt[k]; mem.set('rebota.relax3d', 1); mem.set('rebota.cfg', cfg); mem.set('rebota.favs', mem.get('rebota.favs', []).filter(f => !MODE[f.id]?.relax)); } if (!mem.get('rebota.gym40', 0)) { cfg.song = cfg.gym = 0; mem.set('rebota.gym40', 1); mem.set('rebota.cfg', cfg); mem.set('rebota.favs', mem.get('rebota.favs', []).map(f => ({ ...f, v10: 1, c: { ...f.c, song: 0 } }))); } if (!mem.get('rebota.mezcla', 0)) { cfg.song = -4; cfg.gym = 0; mem.set('rebota.mezcla', 1); mem.set('rebota.cfg', cfg); } if (!mem.get('rebota.arena', 0)) { for (const k in cfg.opt) if (!MODE[k] && k !== 'lucha') delete cfg.opt[k]; mem.set('rebota.arena', 1); mem.set('rebota.cfg', cfg); mem.set('rebota.favs', mem.get('rebota.favs', []).map(f => MODE[f.id]?.relax && f.c ? { ...f, c: { ...f.c, opt: { ...f.c.opt, [f.id]: { ...(f.c.opt || {})[f.id], tx: 'arena' } } } } : f)); } cfg.fps = 60; if (!cfg.vista) { cfg.vista = cfg.mode === 'lucha' ? 'lucha' : MODE[cfg.mode]?.relax || (cfg.mode === 'azar' && cfg.solo === 9) ? 'asmr' : 'bolas'; if (cfg.solo === 9) cfg.solo = null; }   // las favoritas de antes siguen siendo de arena; sin estelas, tampoco en lo guardado de antes; y siempre 60, aunque quedara guardado 30 de antes
const keep = () => mem.set('rebota.cfg', cfg);
const dbg = window.__rebota = { get run() { return run; }, get ended() { return ended; }, get serie() { return serie; }, cfg, nueva: o => nueva(o), makeRun: (...a) => makeRun(...a), musica: (s, k) => musica(s, k), semilla: id => semilla(id), tipo: (s, c, id) => cual(s, c || cfg, id).song };   // para revisar desde la consola
/* los modos que se han eliminado con «Editar»: no salen en las listas ni en las sorpresas. Se quedan apuntados aquí aunque se vuelva a los ajustes de fábrica */
const fuera = new Set(mem.get('rebota.fuera', []).filter(id => MODE[id])), quedan = f => MODES.filter(m => !fuera.has(m.id) && f(m));
/* las dos secciones con modos y sus apartados. cfg.vista: de qué sección es lo que suena; cfg.solo: de qué apartado, si se ha elegido una sorpresa suya */
const vistaDe = id => id === 'lucha' ? 'lucha' : MODE[id]?.prueba ? 'prueba' : MODE[id]?.relax ? 'asmr' : 'bolas';
const SUB = { prueba: [], asmr: [['Cubos que caen', m => m.cae], ['Cortes y dibujos', m => !m.cae]], bolas: GROUPS.slice(0, 9).map((n, g) => [n, m => m.g === g]) }, enSub = (v, k) => m => vistaDe(m.id) === v && (k == null || !SUB[v][k] || SUB[v][k][1](m));
let midi = null, midiName = '', ownBuf = null, ownName = '';

/* ---------- una tirada: modo + semilla + ajustes = siempre la misma animación ---------- */
/* qué suena: de serie, mezcla: cada tirada saca al azar canción de gimnasio (beats.js), pieza de piano o sonidos de rebote. Sale de la semilla, para que al repetir y al descargar sea lo mismo.
   song: -4 mezcla, 0 canción de gimnasio, -2 sólo piano, -3 sólo rebotes, -1 tu MIDI, n la pieza n */
const TIPOS = [0, -2, -3], CALMA = [-3], cual = (seed, c, id) => MODE[id]?.relax ? { ...c, song: -3 } : c.song === -4 ? { ...c, song: new RNG(seed ^ 0x1d872b41).pick(TIPOS) } : c;      // en Relax nunca hay música: silencio y sólo el sonido de lo que pasa
/* los modos a compás y las luchas van siempre con su canción: se mueven con ella. c, ya pasado por cual() */
const gymSuena = (id, c) => !!MODE[id]?.gym || !!MODE[id]?.lucha || (!ownBuf && (!c.song || (c.song === -1 && !midi)));
/* una sola cosa cada vez: la canción, la melodía o los rebotes. Con canción no hay nada más; con pieza de piano, MIDI o audio propio,
   sólo sus notas; en «sólo rebotes», la nota de cada golpe o su ruidito, nunca los efectos grandes que se montan encima */
const solo = (sink, que) => e => { if (e.k === 'start' || e.k === que[0] || (que === 'nota+' && e.k === 'f' && !/boom|riser|whoosh|shatter|snap/.test(e.n))) sink(e); };
function musica(seed, k) { if (k > 0 && SONGS[k - 1]) return SONGS[k - 1][1]; if (k === -1 && midi) return midi; if (k === -3) return null; const r = new RNG(seed ^ 0x7f4a7c15); r.chance(.5); return k === -2 ? r.pick(PIANO) : null; }
/* semilla nueva, con una pieza que no haya salido hace poco */
let oidas = [];
let gyms = [], mezcla = [], mezclaR = [];
function semilla(id = cfg.mode) {
  let c = cfg, ok = () => true;
  if (c.song === -4 && !gymSuena(id, { song: -2 })) {      // la mezcla va por tandas de tres, barajadas: sin rachas largas de lo mismo
    const baraja = l => l.map(k => [Math.random(), k]).sort((a, b) => a[0] - b[0]).map(x => x[1]), rx = MODE[id]?.relax; if (rx) { if (!mezclaR.length) mezclaR = baraja(CALMA); } else if (!mezcla.length) mezcla = baraja(TIPOS); const k = (rx ? mezclaR : mezcla).pop(); c = { ...cfg, song: k }; ok = s => cual(s, cfg, id).song === k;
  }
  const saca = () => { let s; do s = rnd(); while (!ok(s)); return s; }; let s, m;
  if (gymSuena(id, c)) { for (let i = 0; i < 300; i++) { s = saca(); m = temaDe(s, cfg.gym, MODE[id]?.duro); if (cfg.gym || !(MODE[id]?.duro ? gyms.slice(-5) : gyms).includes(m)) break; } gyms = [...gyms, m].slice(-25); return s; }
  if (c.song !== -2) return saca();
  for (let i = 0; i < 3000; i++) { s = saca(); m = musica(s, -2); if (!oidas.includes(m)) break; } oidas = [...oidas, m].slice(-30); return s;
}
function makeRun(id, seed, c, speed, sink) {
  c = cual(seed, c, id);
  sink = solo(sink, gymSuena(id, c) ? 'b' : MODE[id].relax ? 'nota+' : ownBuf || musica(seed, c.song) ? 'nota' : 'nota+');
  const S = SCENES[id], look = makeLook(new RNG(seed ^ 0x51ed270b), S.looks || 'dml', c.look === 'mio' && c.own ? ownLook(c.own.bg, c.own.s) : typeof c.look === 'number' ? c.look : null);
  if (c.ball === 'plano') { look.shade = 0; look.spec = 0; } else if (c.ball === 'mate') { look.shade = .9; look.spec = 0; } else if (c.ball === 'brillo') { look.shade = .9; look.spec = .6; }
  look.bloom *= c.glow; look.glow *= c.glow; look.trail = c.trail;
  const gym = MODE[id].gym, fondo = !gym && gymSuena(id, c), song = gym || fondo ? null : musica(seed, c.song), snd = MODE[id].lucha ? new Pelea(new RNG(seed ^ 0x2545f491), sink, { tema: temaDe(seed, c.gym), pitch: c.pitch }) : gym ? new (MODE[id].duro ? Machaca : Ritmo)(new RNG(seed ^ 0x2545f491), sink, { tema: temaDe(seed, c.gym, MODE[id].duro), dur: c.dur && c.dur < 60 ? c.dur : 0, pitch: c.pitch }) : fondo ? new Fondo(new RNG(seed ^ 0x2545f491), sink, { tema: temaDe(seed, c.gym), pitch: c.pitch, vel: speed }) : new Score(new RNG(seed ^ 0x2545f491), sink, { song, ins: c.ins ?? (song ? 4 : null), pad: false, pitch: c.pitch });
  snd.asmr = !!MODE[id].relax; const sc = new S({ rng: new RNG(seed ^ 0x9e3779b9), look, snd, opt: c.opt[id] || {}, parts: c.parts, shake: c.shake, tam: c.tam }); return { id, seed, look, snd, sc, speed, texto: c.txt ? fraseDe(id, seed, sc, c.fr) : null, n: 0, step() { sc.step(DT); this.n++; } };
}
const soundOpt = () => ({ vol: cfg.vol, own: ownBuf, ownMode: cfg.ownMode });

/* ---------- escenario ---------- */
const screen = $('#screen'), cv = $('#cv'), quiet = matchMedia('(prefers-reduced-motion:reduce)').matches; let G; try { G = new Gfx(cv); } catch (e) { setTimeout(() => toast('Este navegador no puede dibujar las animaciones. Prueba con Chrome, Edge o Safari actualizados.')); }
let vista = 'inicio', taller = false, lista = 'asmr', grupo = -1, edita = false, dormida = false;
let run = null, total = 0, paused = false, ended = true, ff = 1, acc = 1, ac = null, player = null, recDest = null, tok = 0, q = 1, fixed = null, expo = null, shot = null, lastBlob = null, tkLast = null, chainT = 0, hold = 0, intro = true, serie = null;

function medida() { if (!G) return; if (fixed) { G.size(fixed[0], fixed[1], false); return; } const r = screen.getBoundingClientRect(); if (r.width < 8) return; const d = Math.min(window.devicePixelRatio || 1, 3), k = Math.min(d, 1080 / Math.min(r.width, r.height * 9 / 16)) * q; G.size(r.width * k, r.height * k, false); if (ended && run && !expo) fondo(); }
new ResizeObserver(medida).observe(screen);

function audioOn() { if (ac) { if (ac.state !== 'running' && !paused) ac.resume(); return; } try { try { navigator.audioSession.type = 'playback'; } catch (e) { } ac = new (window.AudioContext || window.webkitAudioContext)({ latencyHint: 'interactive' }); ac.resume(); if (run && !ended) nuevoPlayer(); } catch (e) { console.warn('sonido', e); ac = null; } }
function nuevoPlayer(fade) { if (player) player.stop(undefined, fade); player = null; if (!ac) return; player = new Player(ac, null, soundOpt()); player.out.gain.value = Player.K * cfg.vol; }
addEventListener('pointerdown', audioOn, { capture: true, passive: true }); addEventListener('keydown', audioOn, true);

/* la canción de gimnasio manda: se apunta casi un segundo por delante, clavada al reloj del sonido, y es la imagen la que la
   sigue. Si el móvil da un tirón, la animación recupera sola y la música ni se corta ni se pisa.
   mus: en el segundo w del sonido va el segundo t de la animación, a velocidad v. pista: lo apuntado hace poco */
let t0sim = 0, mus = null, pista = [], quieto = 0, ultAc = -1; const cuando = t => mus.w + (t - mus.t) / mus.v, suenaYa = e => { const w = cuando(e.t), n = ac.currentTime; if (w > n - .04 || e.b === 'f') player.ev(e, Math.max(w, n)); };
const sink = e => {
  if (e.k === 'b') {
    if (e.b !== 'corta') { pista.push(e); if (mus && player) suenaYa(e); return; }
    pista = pista.filter(x => x.t < e.t); if (mus && player) { const w = Math.max(cuando(e.t), ac.currentTime + .02); player.corta(w); mus = { v: mus.v, w, t: e.t }; } return;
  }
  if (!player || !ac || ff > 4) return; const w = ac.currentTime + .03 + Math.max(0, (e.t - t0sim) / (run.speed * ff)); player.ev(e, w);
};
function bombea() {
  if (!run || ended || paused || hold > 0 || !player || !ac || !run.snd.adelanta || (expo && expo.live !== true)) return; const n = ac.currentTime, v = run.speed * ff, t = run.sc.t; let t1 = t;
  if (mus && (mus.v !== v || (n - mus.w) * v + mus.t < t - .35 * v)) { const x = mus.t + (n - mus.w) * mus.v; if (x > t) t1 = x; player.corta(n); mus = null; }      // cambia la velocidad, o el sonido se quedó parado
  if (ff > 4) { pista = pista.filter(e => e.t > t - 3); return; } if (ac.state !== 'running') return;
  if (!mus) { mus = { v, w: n + (t1 > t ? .015 : .06), t: t1 }; for (const e of pista) if (e.t >= t1 - .001 || e.b === 'f') suenaYa(e); }
  run.snd.adelanta(mus.t + (n - mus.w + .8) * v); if (pista.length > 600) pista = pista.filter(e => e.t > t - 3);
}
setInterval(bombea, 100);
/* cuántos pasos toca dar en este fotograma (d: segundos) para ir con la canción */
function pasos(d) {
  const v = run.speed * ff, p = d * v / DT; if (!player || !ac || !run.snd.adelanta || ff > 4) return p; const n = ac.currentTime; quieto = n === ultAc ? quieto + d : 0; ultAc = n;
  if (quieto > .6) return p; if (ac.state !== 'running') return 0; bombea(); if (!mus) return p;      // el sonido está arrancando: se le espera un momento
  const f = (mus.t + (n - clamp(ac.outputLatency || 0, 0, .3) - mus.w) * v - run.sc.t) / DT - acc, x = f - p; if (run.n < 12 && f < 0) return 0;
  return x * DT > .1 * v ? f : Math.max(0, p + clamp(x * .1, -.2 * p, .2 * p));
}

function acento(L) {                                     // la página se viste con los colores de la animación
  const s = L.stops.map(c => { const o = toLab(c), C = Math.hypot(o[1], o[2]); return { c, o, h: Math.atan2(o[2], o[1]), p: C * (o[0] > .58 ? 1 : .45) * (o[0] > .93 ? .3 : 1) }; }).sort((a, b) => b.p - a.p), up = x => x.o[0] < .66 ? fromLab([.68, x.o[1], x.o[2]]) : x.c, a = s[0], b = s.slice(1).sort((x, y) => y.p * (.4 + Math.abs(angDiff(y.h, a.h))) - x.p * (.4 + Math.abs(angDiff(x.h, a.h))))[0] || a, R = document.documentElement.style; R.setProperty('--a', toCss(up(a))); R.setProperty('--b', toCss(up(b)));
}

let bag = []; const bolsa = () => { if (!bag.length) { const v = cfg.vista === 'lucha' ? 'bolas' : cfg.vista; let l = quedan(enSub(v, cfg.solo)); if (!l.length) l = quedan(enSub(v)); if (!l.length) l = MODES.filter(enSub(v)); bag = l.map(m => m.id).sort(() => Math.random() - .5); if (run && bag[bag.length - 1] === run.id) bag.reverse(); } return bag.pop(); };

/* duración de una tirada, corriéndola sin dibujar y a trozos; si tarda demasiado, la típica del modo */
async function medir(id, seed, my) { const r = makeRun(id, seed, cfg, 1, () => { }); if (r.sc.prep) { await r.sc.prep.catch(() => { }); if (my !== tok) return null; if (!r.sc.listo) return MODE[id].T; } const t0 = performance.now(); let t = t0; while (!r.sc.done && r.n < 120 * 130) { r.step(); if ((r.n & 31) === 0 && performance.now() - t > 14) { await pausa(); if (my !== tok) return null; t = performance.now(); if (t - t0 > 900) return MODE[id].T; } } return r.n * DT; }
const LARGO = 61, otra = () => { const id = cfg.mode === 'azar' ? bolsa() : cfg.mode; return { id, seed: semilla(id) }; };
/* busca una tirada que dure lo pedido y afina un poco la velocidad */
async function encajar(id, seed, my, fija) { const t0 = performance.now(); const que = s => { const c = cual(s, cfg, id); return gymSuena(id, c) ? temaDe(s, c.gym, MODE[id].duro) : musica(s, c.song); }, m0 = que(seed), igual = () => { let s; for (let i = 0; i < 3000; i++) if (que(s = rnd()) === m0) break; return s; }; let b = null; for (let k = 0; k < 8 && (!b || performance.now() - t0 < 1500); k++) { const s = k ? igual() : seed, t = await medir(id, s, my); if (t === null) return null; const v = clamp(t / cfg.dur, .75, 1.5), e = Math.abs(Math.log(t / v / cfg.dur)) * 9 + Math.abs(Math.log(v)); if (!b || e < b.e) b = { seed: s, speed: v, T: t / v, e }; if (fija || e < .14) break; } return b; }

async function nueva(o = {}) {
  if (expo) return; if (cfg.mez && o.seed === undefined) { cfg.mez = false; cfg.song = -4; cfg.gym = 0; keep(); pintaAjustes(); } const my = ++tok; clearTimeout(chainT); const id = o.id || (cfg.mode === 'azar' ? bolsa() : cfg.mode); let seed = o.seed ?? semilla(id), speed = o.speed || 1, T = o.total || 0; serie = cfg.dur >= 60 && !o.speed ? { l: [{ id, seed }], i: 0, t: 0 } : null;
  if (cfg.dur && !serie && !o.speed) { $('#clock').innerHTML = '<small>' + L('buscando…', 'searching…') + '</small>'; const b = await encajar(id, seed, my, o.seed !== undefined); if (!b) return; ({ seed, speed, T } = b); }
  if (my === tok) empezar(id, seed, speed, T, o.quiet);
}
const titulo = r => r.sc.nombres ? r.sc.nombres().join(' contra ') : MODE[r.id].n;      // en español; lo que se ve lo traduce idioma.js
function empezar(id, seed, speed, T, silent) {
  if (!G) return; const cola = ended && !gymSuena(id, cual(seed, cfg, id)) ? 1.2 : .25; run = makeRun(id, seed, cfg, speed, sink); dormida = false; total = T; ended = false; paused = false; acc = 1; lastBlob = null; t0sim = 0; mus = null; pista = []; quieto = 0; hold = silent || !llena() || expo ? 0 : fsNew ? .75 : .4; fsNew = false; intro = !!silent && intro; if (ac) { ac.resume(); nuevoPlayer(cola); } G.reset(); ponFrase(); acento(run.look); $('#mask').classList.remove('on'); $('#hName').textContent = $('#mNom span').textContent = titulo(run); B.classList.toggle('intro', intro); if (!silent) hud(false); pintaPausa(); pintaModo(); $('#bFav').setAttribute('aria-pressed', 'false'); cta(); despierta();
}
/* la frase del vídeo se ve también aquí, tal como saldrá */
function ponFrase() { const r = run; if (!G || !r) return; r.texto = cfg.txt ? fraseDe(r.id, r.seed, r.sc, cfg.fr) : null; G.marco(marcoDe(r.id, r.texto)); G.text(null); const b = $('#otraFrase'); if (b) b.hidden = !cfg.txt; if (r.texto) letra.then(() => { if (run === r && r.texto) { G.text(lienzoFrase(r.texto, MODE[r.id].cae)); if (ended || paused) repinta(); } }); else if (ended) repinta(); }
function repinta() { if (!run.n || expo) return; G.begin(run.look, 1); run.sc.draw(G); G.end(); }
const cambiaFrase = () => { lastBlob = null; ponFrase(); cta(); };
/* que el móvil no apague la pantalla a mitad: se pide al navegador y, donde no deja, un vídeo diminuto en marcha bajo la animación hace lo mismo */
let vigilia = null;
function despierta() {
  const fp = document.featurePolicy; if (navigator.wakeLock && (!fp || fp.allowsFeature('screen-wake-lock'))) { try { navigator.wakeLock.request('screen').catch(() => { }); } catch (e) { } if (fp) return; }
  if (!movil() || intro) return; try { if (!vigilia) { const c = document.createElement('canvas'), x = c.getContext('2d'); c.width = c.height = 16; let k = 0; setInterval(() => { x.fillStyle = k++ & 1 ? '#000' : '#020202'; x.fillRect(0, 0, 16, 16); }, 500); vigilia = el('video', { playsinline: '', 'aria-hidden': 'true', tabindex: '-1' }); vigilia.muted = true; vigilia.srcObject = c.captureStream(2); screen.prepend(vigilia); } vigilia.play().catch(() => { }); } catch (e) { }
}
const repetir = f => { if (!run || (expo && f !== 'grabar')) return; clearTimeout(chainT); if (serie) { serie.i = serie.t = 0; empezar(serie.l[0].id, serie.l[0].seed, 1, 0); } else empezar(run.id, run.seed, run.speed, total); };
function pausar(v = !paused) { if (expo) return; if (!run || ended) return ended ? movil() ? repetir() : nueva() : 0; if (movil() && intro) return repetir(); paused = v; if (ac) paused ? ac.suspend() : ac.resume(); pintaPausa(); $('#mask').classList.toggle('on', paused); if (llena()) hud(paused); }
function pintaPausa() { const b = $('#bPause'); b.querySelector('use').setAttribute('href', paused || ended || (intro && movil()) ? '#play' : '#pau'); b.lastElementChild.textContent = paused ? 'Seguir' : ended || (intro && movil()) ? 'Ver' : 'Pausa'; }

/* ---------- reloj: pasos fijos e interpolación, fluido a cualquier refresco ---------- */
let last = 0, hz = 16.67, slow = 0, seen = 0, hz0 = 0, tope = false; const difs = [];
function cuadro(now) {
  requestAnimationFrame(cuadro); let d = now - last; last = now; if (!G || G.lost) return; if (d > 250 || d <= 0) d = hz; difs.push(d); if (difs.length > 40) difs.shift(); if (difs.length === 40 && (++seen % 20) === 0) { const od = difs.slice().sort((a, b) => a - b), r3 = run && MODE[run.id]?.relax && Tres.nv > 0; hz = od[20]; if (!fixed && !expo && !document.hidden && run && !ended && !paused) { slow = (hz > 22 && (!tope || r3)) || (r3 && od[33] > 25) ? slow + 1 : 0; if (r3 && slow >= 2) { slow = difs.length = 0; Tres.nv--; medida(); } else if (slow >= 4) { slow = difs.length = 0; if (q < 1 && hz > hz0 * .88) { q = 1; tope = true; } else if (q > .5) { hz0 = hz; q *= .76; } medida(); } } } const k = Math.round(d / hz); if (k >= 1 && k < 6 && Math.abs(d - k * hz) < hz * .3) d = k * hz;
  if (expo && expo.live !== true) return; if (!run || ended || !taller) return;
  if (hold > 0 || (run.sc.prep && !run.sc.listo)) { hold -= d / 1000; if (run.sc.falla) { run.sc.falla = false; toast('No he podido cargar esta animación. Comprueba la conexión y pulsa Repetir.'); } G.begin(run.look, 1); G.end(); acc = 1; return; }
  if (!paused) { t0sim = run.sc.t; acc += pasos(d / 1000); let g = 0; const lim = performance.now() + 28; while (acc >= 1 && !run.sc.done) { run.step(); acc -= 1; if (++g > 160 || (g > 6 && performance.now() > lim)) { acc = Math.min(acc, 1); break; } } }
  G.begin(run.look, clamp(acc)); run.sc.draw(G); G.end(); if (shot) { const f = shot; shot = null; f(cv); } if ((seen & 3) === 0 || paused) reloj(); if (run.sc.done && !paused) fin();
}
function reloj() { const t = (run ? run.n * DT / run.speed : 0) + (serie ? serie.t : 0); $('#clock').innerHTML = num(t) + ' s' + (total ? '<small>' + L('de ', 'of ') + num(total, 0) + ' s</small>' : ''); }
function fin() {
  ended = true; reloj(); if (mus && player) player.corta(ac.currentTime + .05); mus = null;
  if (serie) { serie.t += run.n * DT; if (serie.t < LARGO) { const n = serie.l[++serie.i] || (serie.l[serie.i] = otra()); empezar(n.id, n.seed, 1, 0, hoja() || !llena()); hold = 0; return; } }
  if (expo && expo.live) { expo.done(); return; }
  pintaPausa(); if (cfg.chain) { chainT = setTimeout(() => nueva(), 650); return; } $('#mask').classList.add('on'); if (llena()) { clearTimeout(hudT); hudT = setTimeout(() => ended && hud(true), 1500); } else hud(true);
}

/* ---------- pantalla completa y móvil ---------- */
const mq = matchMedia('(max-width:620px),(pointer:coarse) and (max-height:500px)'), B = document.body; const movil = () => B.classList.contains('movil'), llena = () => B.classList.contains('llena'); let hudT = 0;
function hud(on, auto) { clearTimeout(hudT); $('#hud').classList.toggle('off', !on); B.classList.toggle('quieta', !on); if (on && auto) hudT = setTimeout(() => !paused && !ended && hud(false), auto); $('#hPlay').hidden = !(ended || paused || intro); }
function modoPagina() { B.classList.toggle('movil', mq.matches); if (!B.dataset.fs) B.classList.remove('llena'); pon(...lee(), true); hud(true); medida(); } mq.addEventListener('change', modoPagina);
let fsNew = false; function pideFs() { try { const e = document.documentElement; if (!document.fullscreenElement && e.requestFullscreen) { fsNew = true; e.requestFullscreen({ navigationUI: 'hide' }).catch(() => { }); } } catch (e) { } }
function entrar() { if (expo) return; B.dataset.fs = 1; B.classList.add('llena'); pideFs(); tok++; clearTimeout(chainT); if (player) { player.stop(); player = null; } ended = true; hud(true); medida(); fondo(); }
function salir() { delete B.dataset.fs; B.classList.remove('llena'); if (document.fullscreenElement) document.exitFullscreen().catch(() => { }); medida(); hud(true); if (ended) movil() ? $('#mask').classList.add('on') : nueva({ quiet: true }); }
document.addEventListener('fullscreenchange', () => { if (!document.fullscreenElement && B.dataset.fs) salir(); else setTimeout(medida, 60); });
function fondo() { if (!G || !run) return; const c = G.tc; G.tc = null; G.reset(); G.begin(run.look, 1); G.end(); G.tc = c; }        // fondo limpio mientras se espera el toque
const HOJA = { asmr: '#modos', bolas: '#modos', prueba: '#modos', lucha: '#lucha', favoritas: '#favoritas' };
const abrir = id => { $$('.abierta').forEach(x => x.classList.remove('abierta')); $(id).classList.add('abierta'); $(id).scrollTop = 0; B.classList.add('hoja'); B.classList.toggle('ajustando', id === '#panel'); }, baja = () => { $$('.abierta').forEach(x => x.classList.remove('abierta')); B.classList.remove('hoja', 'ajustando'); if (edita) editar(false); };
/* en el móvil, al cerrar la hoja se vuelve a lo que está sonando, sea de la sección que sea */
const cerrar = () => { const h = hoja(); baja(); if (h && movil() && vista !== 'inicio') { vista = cfg.vista; history.replaceState(null, '', '#' + ruta()); pintaPagina(); } }; $$('[data-close]').forEach(b => b.onclick = cerrar);
const hoja = () => !!$('.abierta');

screen.addEventListener('click', e => { if (expo) return; if (hoja() && !B.classList.contains('ajustando')) return cerrar(); if (!llena()) { if (movil()) return pausar(); if (paused) return pausar(false); return nueva(); } if (movil()) { if (ended || intro) { pideFs(); return repetir(); } if (paused) return pausar(false); const on = $('#hud').classList.contains('off'); hud(on, on ? 3200 : 0); } else nueva(); });
addEventListener('pointermove', e => { if (llena() && !movil() && e.pointerType === 'mouse' && !ended && Math.hypot(e.movementX, e.movementY) > 2) hud(true, 1400); }, { passive: true });
$('#hPlay').onclick = e => { e.stopPropagation(); if (movil()) pideFs(); paused ? pausar(false) : movil() ? repetir() : nueva(); }; $('#hNext').onclick = () => { if (movil()) pideFs(); cerrar(); nueva(); }; $('#hAgain').onclick = () => { cerrar(); repetir(); }; $('#hSave').onclick = () => guardarVideo(); $('#hClose').onclick = salir;
const verModos = () => { if (llena()) salir(); ir(cfg.vista); };
$('#bAju').onclick = () => { if (!expo) abrir('#panel'); }; $('#hSet').onclick = () => { if (movil()) abrir('#panel'); else { salir(); $('#panel').scrollIntoView({ block: 'center' }); } }; $('#hModes').onclick = verModos;
$('#bNext').onclick = () => nueva(); $('#bAgain').onclick = repetir; $('#bPause').onclick = () => pausar(); $('#bFull').onclick = entrar; $('#bFav').onclick = () => favorito(); $('#mNom').onclick = verModos; $$('#mtabs button').forEach(b => b.onclick = () => { if (expo) return; const v = b.dataset.v; v === vista && hoja() && !B.classList.contains('ajustando') ? cerrar() : ir(v); }); $('#bSave').onclick = () => guardarVideo(); $('#bTk').onclick = () => guardarVideo(!movil()); $('#bStop').onclick = e => { e.stopPropagation(); if (expo) expo.stop = true; };
$$('[data-ff]').forEach(b => b.onclick = () => { ff = +b.dataset.ff; $$('[data-ff]').forEach(x => x.setAttribute('aria-pressed', x === b)); });
addEventListener('click', e => { if (e.detail && e.target.closest) e.target.closest('button,summary')?.blur(); });
addEventListener('keydown', e => { if (e.target.closest('input,select,textarea') || e.metaKey || e.ctrlKey || e.altKey || expo || $('#listo').open || !taller) return; const k = e.key.toLowerCase(); if (k === ' ') { if (e.target.closest('button,summary')) return; e.preventDefault(); pausar(); } else if (k === 'n') nueva(); else if (k === 'r') repetir(); else if (k === 'f') llena() ? salir() : entrar(); else if (k === 'g') guardarVideo(); else if (k === 'escape') { if (hoja()) cerrar(); else if (B.dataset.fs) salir(); } });
document.addEventListener('visibilitychange', () => { if (!ac) return; document.hidden ? (!expo && ac.suspend()) : (!paused && taller && ac.resume()); });

/* ---------- avisos ---------- */
let toT = 0; function toast(t, b, f) { const o = $('#toast'), [s, k] = o.children; s.textContent = t; k.hidden = !b; if (b) { k.textContent = b; k.onclick = () => { o.hidden = true; f(); }; } o.hidden = false; clearTimeout(toT); toT = setTimeout(() => o.hidden = true, b ? 14000 : 5200); }

/* ---------- vídeo ---------- */
/* con el vídeo hecho se abre una ventana: compartir exige un toque reciente, y crear el vídeo tarda más de lo que el navegador lo recuerda */
let listo = null, listoUrl = '';
const GUIA = 'Elige Instagram o TikTok en el menú que se abre. Si no aparecen, elige Guardar vídeo.';      // qué apps salen lo decide el móvil
/* en el ordenador el menú de compartir del sistema no conoce Instagram ni TikTok: en su lugar, un botón por red que descarga el vídeo, copia la descripción y abre su página de subida */
const TEL = /iPhone|iPad|iPod|Android/.test(navigator.userAgent) || (/Mac/.test(navigator.userAgent) && navigator.maxTouchPoints > 1), PC = !TEL;
const RED = { Instagram: ['https://www.instagram.com/', 'En Instagram, pulsa Publicación, arrastra ahí el vídeo desde Descargas y pega la descripción'], TikTok: ['https://www.tiktok.com/tiktokstudio/upload', 'En TikTok, arrastra el vídeo desde Descargas y pega la descripción'], YouTube: ['https://www.youtube.com/upload', 'En YouTube, arrastra el vídeo desde Descargas, ponle un título y pega la descripción'] }; let bajado = null;
if (PC) { for (const i of ['#lTres', '#lAmbos', '#lYt']) $(i).hidden = false; $('#listo').classList.add('pc'); $('#lAbreT').textContent = 'Descarga el vídeo, copia la descripción y abre la web para subirlo:'; $('#lDescT').textContent = 'se copia sola al elegir la red'; for (const a of document.querySelectorAll('#lAbre a')) { a.href = RED[a.dataset.red][0]; a.target = '_blank'; a.rel = 'noopener'; } }
const descarga = () => { const a = el('a', { href: listoUrl, download: listo.name }); $('#listo').append(a); a.click(); a.remove(); bajado = listo; };
/* ninguna de las dos apps deja que una web rellene su descripción: se copia sola en el mismo toque de compartir y allí sólo hay que pegarla */
let otraD = 0, descDe = null; const PEGA = PC ? 'Descripción copiada. Pégala donde quieras.' : 'Descripción copiada: en la app, mantén pulsado el hueco del texto y elige Pegar.';
const ponDesc = () => { $('#lTexto').value = descripcion(serie ? { ...run, id: serie.l[0].id, sc: null } : run, otraD, cfg.fr); };
async function copiaDesc() {
  const t = $('#lTexto'); if ($('#lDesc').hidden || !t.value.trim()) return false; try { await navigator.clipboard.writeText(t.value); return true; } catch (e) { }
  try { t.focus(); t.select(); const ok = document.execCommand('copy'); t.blur(); return ok; } catch (e) { return false; }
}
$('#lOtra').onclick = () => { otraD++; ponDesc(); }; $('#lCopia').onclick = async () => { $('#lNota').textContent = await copiaDesc() ? PEGA : 'El navegador no ha dejado copiar. Mantén pulsado el texto y elige Copiar.'; };
function bajar(name, blob, msg) {
  const video = blob.type.startsWith('video/'), file = new File([blob], name, { type: blob.type.split(';')[0] }); let puede = false; try { puede = video && !!navigator.canShare && navigator.canShare({ files: [file] }); } catch (e) { }
  if (listoUrl) URL.revokeObjectURL(listoUrl); listoUrl = URL.createObjectURL(blob); listo = file; const v = $('#lV'); v.hidden = !video; if (video) v.src = listoUrl;
  $('#lDesc').hidden = !video; if (video && run && descDe !== blob) { descDe = blob; otraD = 0; ponDesc(); }      // si ya la había retocado para este vídeo, se queda
  if (PC) puede = false; if (conExt()) $('#lAbreT').textContent = 'Abre la ventana de subir con el vídeo y la descripción puestos:'; $('#lAbre').hidden = PC ? !video : !puede; $('#lComp').hidden = !puede; $('#listoT').textContent = video ? 'Vídeo listo' : 'Vídeos listos'; $('#lNota').textContent = [msg, puede ? GUIA : video && PC ? '' : video ? 'Este navegador no puede compartir vídeos directamente. Guárdalo y súbelo desde la app.' : 'Se guardan juntos en un .zip.'].filter(Boolean).map(tr).join(' ');
  if (run && !ended && !paused) pausar(true); if (!$('#listo').open) $('#listo').showModal(); cta();
}
$('#lComp').onclick = async () => {
  const b = $('#lComp'); b.disabled = true; $('#lV').pause();
  const cop = copiaDesc();      // sin esperar: compartir tiene que ir en el mismo toque
  try { const s = navigator.share({ files: [listo] }); if (await cop) $('#lNota').textContent = PEGA; await s; $('#lNota').textContent = await cop ? PEGA : 'Enviado a la app que has elegido. Si quieres la descripción, cópiala con el botón Copiar.'; }
  catch (e) { $('#lNota').textContent = e && e.name === 'AbortError' ? GUIA : 'El móvil no ha dejado compartir este vídeo. Guárdalo y súbelo desde la app.'; }
  finally { b.disabled = false; $('#lNota').scrollIntoView({ block: 'nearest' }); }
};
/* con la extensión de Chrome instalada (carpeta extension/), ella abre la red y deja el vídeo y la descripción puestos */
const conExt = () => PC && !!document.documentElement.dataset.subidor;
/* varias redes a la vez: hace falta la extensión 1.1 o posterior; con YouTube, la 1.2 */
const extDesde = n => { const [a, b] = (document.documentElement.dataset.subidor || '0.0').split('.').map(Number); return a > 1 || a === 1 && b >= n; };
const porExt = (red, mas) => new Promise(res => { const id = Math.random(), fin = ok => { removeEventListener('message', f); clearTimeout(t); res(ok); }, f = e => { if (e.source === window && e.data && e.data.rebota === 'subida' && e.data.id === id) fin(e.data.ok); }, t = setTimeout(() => fin(false), 60000); addEventListener('message', f); postMessage({ rebota: 'subir', id, red, nombre: listo.name, video: listo, texto: $('#lTexto').value, ...mas }, location.origin); });
const pideExt = (son, v) => { const n = $('#lNota'), d = document.createElement('a'); d.href = 'extension/rebota-1.3.1.zip'; d.textContent = L('Descárgala aquí', 'Download it here'); n.textContent = L('Para ' + son + ' necesitas la extensión de Chrome ' + v + ' o posterior. ', 'To ' + son + ' you need version ' + v + ' or later of the Chrome extension. '); n.append(d, L(', instálala y recarga esta página.', ', install it and reload this page.')); n.scrollIntoView({ block: 'nearest' }); };
let yaTres = false;
for (const a of document.querySelectorAll('#lAbre .btn')) a.addEventListener('click', async ev => {
  const cual = a.dataset.red, dos = cual === 'Ambos' || cual === 'Tres', son = { Ambos: L('Instagram y TikTok', 'Instagram and TikTok'), Tres: L('Instagram, TikTok y YouTube', 'Instagram, TikTok and YouTube') }[cual] || cual;
  if (dos && !extDesde(cual === 'Tres' ? 2 : 1) || cual === 'YouTube' && conExt() && !extDesde(2)) { ev.preventDefault(); pideExt(L('subirlo a ', 'upload it to ') + son, cual === 'Ambos' ? '1.1.0' : '1.2.0'); return; }
  if (cual === 'Tres' && !yaTres) { ev.preventDefault(); return abreProg(); }
  if (conExt()) {
    ev.preventDefault(); if (a.dataset.va) return; a.dataset.va = 1; $('#lV').pause(); copiaDesc(); if (run && !ended && !paused) pausar(true); const red = a.dataset.red; $('#lNota').textContent = L('Preparando el vídeo para ', 'Getting the video ready for ') + son + '…'; const ok = await porExt(red); delete a.dataset.va;
    $('#lNota').textContent = ok ? dos ? L(son + ' se han abierto en ' + (cual === 'Tres' ? 'tres' : 'dos') + ' ventanas, y el vídeo y la descripción se ponen solos. No las toques hasta que todos los carteles digan «Todo listo». Allí sólo te queda publicar.', son + ' opened in ' + (cual === 'Tres' ? 'three' : 'two') + ' windows, and the video and description fill in by themselves. Leave them alone until every note says “Todo listo”. Then you only have to post.') : L(red + ' se ha abierto en otra pestaña, y el vídeo y la descripción se ponen solos. Allí sólo te queda publicar.', red + ' opened in another tab, and the video and description fill in by themselves. Then you only have to post.') : 'La extensión no ha respondido. Recarga esta página y vuelve a probar, o guarda el vídeo y súbelo a mano.'; return;
  }
  if (TEL) return void copiaDesc(); $('#lV').pause();
  const t = $('#lTexto'); let ok = false; try { t.focus(); t.select(); ok = document.execCommand('copy'); } catch (e) { } const cop = ok || copiaDesc();      // copiar al momento: la pestaña nueva se lleva el foco
  if (bajado !== listo) descarga(); const tecla = /Mac/.test(navigator.userAgent) ? 'Cmd + V' : 'Ctrl + V';
  $('#lNota').textContent = tr(RED[a.dataset.red][1]) + (await cop ? L(' con ', ' with ') + tecla + '.' : L('. El navegador no ha dejado copiarla: usa el botón Copiar.', '. The browser did not let us copy it: use the Copy button.')); $('#lNota').scrollIntoView({ block: 'nearest' });
});
/* ---- programar ---- la extensión pone el vídeo en las tres redes para un día y una hora en punto, y cuenta cómo ha quedado. Aquí se guarda, así que sigue estando al volver.
   agenda = { «2026-12-27T18»: { nombre, redes: { Instagram: 'va' | 'ok' | 'no', … } } } */
const REDES3 = ['Instagram', 'TikTok', 'YouTube'], DIAS = 29, H2 = n => String(n).padStart(2, '0'), claveDia = d => d.getFullYear() + '-' + H2(d.getMonth() + 1) + '-' + H2(d.getDate()), fechaDe = k => new Date(+k.slice(0, 4), k.slice(5, 7) - 1, +k.slice(8, 10), +k.slice(11, 13));
let agenda = mem.get('rebota.agenda', {}), pDia = '', pHora = -1; for (const k in agenda) if (fechaDe(k) < Date.now() - 864e5) delete agenda[k];
const faltan = x => REDES3.filter(r => !x || x.redes[r] !== 'ok'), hechoYa = x => !!x && !faltan(x).length, clave = () => pDia + 'T' + H2(pHora);
const bonito = (k, o = { weekday: 'long', day: 'numeric', month: 'long' }) => fechaDe(k).toLocaleDateString(L('es-ES', 'en-US'), o) + L(' a las ', ' at ') + fechaDe(k).getHours() + ':00';
/* lo que diga la extensión manda, salvo que aquí ya constara como programado */
addEventListener('message', e => {
  if (e.source !== window || !e.data || e.data.rebota !== 'agenda') return; const x = e.data.agenda || {};
  for (const k in agenda) for (const r in agenda[k].redes) if (agenda[k].redes[r] === 'va' && !(x[k] && x[k].redes[r] === 'va') && Date.now() - (agenda[k].hora || 0) > 6e4) agenda[k].redes[r] = 'no';
  for (const k in x) { if (fechaDe(k) < Date.now() - 864e5) continue; const a = agenda[k] ||= { nombre: x[k].nombre, redes: {} }; for (const r in x[k].redes) if (a.redes[r] !== 'ok') a.redes[r] = x[k].redes[r]; }
  mem.set('rebota.agenda', agenda); if ($('#lProg').hidden) return; pintaProg(); const y = pHora < 0 ? null : agenda[clave()];
  if (y && y.hora && !$('#pVa').dataset.va && !Object.values(y.redes).includes('va')) $('#lNota').textContent = hechoYa(y) ? L('Programado en las tres para el ', 'Scheduled on all three for ') + bonito(clave()) + '.' : L('Falta ', 'Still missing: ') + faltan(y).join(L(' y ', ' and ')) + L('. Mira qué dice el cartel de su ventana.', '. Check the note in its window.');
});
const preguntaExt = (cuando, haz) => { if (extDesde(3)) postMessage({ rebota: 'agenda?', cuando, haz }, location.origin); };
function abreProg(on = true) { $('#lProg').hidden = !on; $('#listo').classList.toggle('agenda', on); $('#listoT').textContent = on ? 'Las tres a la vez' : 'Vídeo listo'; $('#lNota').textContent = ''; if (!on) return; $('#lV').pause(); preguntaExt(); if (!pDia || fechaDe(pDia + 'T23') < Date.now()) { pDia = claveDia(new Date()); pHora = -1; } if (![...Array(24).keys()].some(puedeHora)) pDia = claveDia(new Date(Date.now() + 864e5)); pintaProg(); $('#listo').scrollTop = 0; }
/* 40 minutos de margen para que suba el vídeo, y 29 días como mucho, lo que deja Meta. TikTok a muchas cuentas sólo les deja 10: se avisa al elegir. La hora que se salta al cambiar la hora de verano no existe */
function puedeHora(h) { const f = fechaDe(pDia + 'T' + H2(h)); return f.getHours() === h && f - Date.now() > 40 * 60e3 && f - Date.now() < DIAS * 864e5; }
function pintaProg() {
  const TICK = '<svg class="i tick" viewBox="0 0 24 24" aria-hidden="true"><path d="m5 13 5 5 9-11"/></svg>', hoy = new Date(), foco = document.activeElement && document.activeElement.dataset && (document.activeElement.dataset.d || document.activeElement.dataset.h);
  $('#pDias').innerHTML = [...L('LMXJVSD', 'MTWTFSS')].map(d => '<span aria-hidden="true">' + d + '</span>').join('') + '<span></span>'.repeat((hoy.getDay() + 6) % 7) + Array.from({ length: DIAS + 1 }, (_, i) => { const d = new Date(hoy.getFullYear(), hoy.getMonth(), hoy.getDate() + i), k = claveDia(d), n = Object.keys(agenda).filter(x => x.startsWith(k) && hechoYa(agenda[x])).length; return '<button type="button" data-d="' + k + '" aria-pressed="' + (k === pDia) + '" aria-label="' + d.toLocaleDateString(L('es-ES', 'en-US'), { weekday: 'long', day: 'numeric', month: 'long' }) + (n ? ', ' + n + L(n > 1 ? ' programados' : ' programado', ' scheduled') : '') + '"><b>' + d.getDate() + '</b>' + (i && d.getDate() > 1 ? '' : '<small>' + (i ? d.toLocaleDateString(L('es-ES', 'en-US'), { month: 'short' }) : L('hoy', 'today')) + '</small>') + (n ? TICK : '') + '</button>'; }).join('');
  $('#pHoras').innerHTML = Array.from({ length: 24 }, (_, h) => { const x = agenda[pDia + 'T' + H2(h)], ok = hechoYa(x), va = x && !ok && Object.values(x.redes).includes('va'); return '<button type="button" data-h="' + h + '" class="' + (ok ? 'ok' : x ? 'medio' : '') + '" aria-pressed="' + (h === pHora) + '"' + (x || puedeHora(h) ? '' : ' disabled') + ' aria-label="' + h + ':00' + (ok ? L(', ya programado', ', already scheduled') : va ? L(', programándose', ', being scheduled') : x ? L(', incompleto', ', incomplete') : '') + '">' + h + ':00' + (ok ? TICK : x ? '<i>' + (va ? '…' : '!') + '</i>' : '') + '</button>'; }).join('');
  const x = pHora < 0 ? null : agenda[clave()], ok = hechoYa(x), va = x && Object.values(x.redes).includes('va'), b = $('#pVa'), corto = pHora < 0 ? '' : bonito(clave(), { weekday: 'short', day: 'numeric', month: 'short' }), f = faltan(x), puede = pHora >= 0 && puedeHora(pHora);
  $('#pQue').hidden = !x; if (x) { $('#pNom').textContent = x.nombre; $('#pRedes').innerHTML = REDES3.map(r => { const e = x.redes[r]; return '<li class="' + (e === 'ok' ? 'ok' : '') + '">' + r + '<span>' + (e === 'ok' ? L('Programado ', 'Scheduled ') + TICK : e === 'va' ? 'En marcha…' : 'Sin confirmar') + '</span></li>'; }).join(''); $('#pMarca').hidden = ok; }
  b.hidden = ok; b.disabled = !puede || va || !!b.dataset.va; b.textContent = pHora < 0 ? 'Elige una hora' : va ? 'Programando…' : x ? L('Programar este vídeo en ', 'Schedule this video on ') + f.join(L(' y ', ' and ')) : L('Programar: ', 'Schedule: ') + corto;
  $('#pLejos').hidden = !puede || !f.includes('TikTok') || fechaDe(clave()) - Date.now() < 10 * 864e5;
  if (foco) { const e = $('#lProg [data-d="' + foco + '"],#lProg [data-h="' + foco + '"]'); if (e) e.focus({ preventScroll: true }); }
}
$('#pDias').onclick = e => { const b = e.target.closest('button'); if (b) { pDia = b.dataset.d; if (pHora >= 0 && !puedeHora(pHora) && !agenda[clave()]) pHora = -1; pintaProg(); } };
$('#pHoras').onclick = e => { const b = e.target.closest('button'); if (b) { pHora = +b.dataset.h; $('#lNota').textContent = ''; pintaProg(); $('#pVa').scrollIntoView({ block: 'nearest' }); } };
$('#pAtras').onclick = () => abreProg(false); $('#pYa').onclick = () => { abreProg(false); yaTres = true; $('#lTres').click(); yaTres = false; };
$('#pQuita').onclick = () => { const k = clave(); delete agenda[k]; mem.set('rebota.agenda', agenda); preguntaExt(k, 'quita'); pintaProg(); $('#lNota').textContent = 'Hora libre en esta página. Si el vídeo ya estaba programado, bórralo también en cada red.'; };
$('#pMarca').onclick = () => { const k = clave(); for (const r of REDES3) agenda[k].redes[r] = 'ok'; mem.set('rebota.agenda', agenda); preguntaExt(k, 'ok'); pintaProg(); };
$('#pVa').onclick = async () => {
  if (!extDesde(3)) return pideExt(L('programar', 'schedule'), '1.3.0'); const b = $('#pVa'), k = clave(); if (b.dataset.va || !puedeHora(pHora)) return pintaProg(); const redes = faltan(agenda[k]);
  b.dataset.va = 1; copiaDesc(); if (run && !ended && !paused) pausar(true); $('#lNota').textContent = 'Preparando el vídeo…'; const ant = agenda[k];
  agenda[k] = { nombre: ant ? ant.nombre : $('#lTexto').value.trim().split('\n')[0].slice(0, 80) || listo.name, hora: Date.now(), redes: { ...(ant && ant.redes), ...Object.fromEntries(redes.map(r => [r, 'va'])) } }; pintaProg();
  const ok = await porExt('Tres', { cuando: k, redes }); delete b.dataset.va; if (!ok) { if (ant) agenda[k] = ant; else delete agenda[k]; } mem.set('rebota.agenda', agenda); pintaProg();
  $('#lNota').textContent = ok ? L('Programando para el ' + bonito(k) + '. No toques las ventanas hasta que sus carteles digan «Programado». Aquí saldrá el tick verde cuando ' + (redes.length > 1 ? 'todas lo confirmen.' : 'lo confirme.'), 'Scheduling for ' + bonito(k) + '. Leave the windows alone until their notes say “Programado”. The green tick appears here once ' + (redes.length > 1 ? 'they all confirm.' : 'it confirms.')) : 'La extensión no ha respondido. Recarga esta página y vuelve a probar.'; $('#lNota').scrollIntoView({ block: 'nearest' });
};
$('#lBaja').onclick = async () => { const cop = copiaDesc(); descarga(); $('#lNota').textContent = tr('Descarga iniciada. Búscalo en Descargas o en Archivos.') + (await cop ? L(' La descripción ya está copiada, lista para pegar.', ' The description is already copied, ready to paste.') : ''); };
$('#lX').onclick = () => $('#listo').close(); $('#listo').addEventListener('close', () => { $('#lV').pause(); abreProg(false); });
function cta() { const s = $('#bSave span'); s.textContent = lastBlob ? 'Compartir vídeo' : cfg.many > 1 ? L('Crear ' + cfg.many + ' vídeos', 'Make ' + cfg.many + ' videos') : 'Crear vídeo'; const t = cfg.res + ' × ' + cfg.res * 16 / 9; $('#saveHint').textContent = L((cfg.many > 1 ? cfg.many + ' animaciones distintas en un .zip, cada una en ' : '') + 'MP4 vertical de ' + t + ' a ' + cfg.fps + ' fps, con sonido.', (cfg.many > 1 ? cfg.many + ' different animations in a .zip, each one a ' : '') + 'Vertical MP4, ' + t + ' at ' + cfg.fps + ' fps, with sound.'); }
function progreso(p, t) { $('#prog').hidden = p === null; if (p === null) return; $('#dial').style.setProperty('--p', p * 100); $('#dial').textContent = Math.round(p * 100) + '%'; if (t) $('#progT').textContent = t; }

/* tk: la animación en pantalla, sola y entera, siempre en 1080 × 1920 a 60 fps aunque los ajustes de vídeo digan otra cosa */
async function guardarVideo(tk) {
  if (expo || !run) return; const cual = serie || run, vol = [cfg.vol, cfg.txt, cfg.fr].join(); if (tk) { if (tkLast && tkLast.cual === cual && tkLast.vol === vol) return bajar(tkLast.name, tkLast.blob, tkLast.msg); } else if (lastBlob) return bajar(lastBlob.name, lastBlob.blob); cerrar(); const n = tk || movil() ? 1 : cfg.many, wasEnd = ended; expo = { stop: false }; hud(false); if (ac) ac.suspend(); await letra; const c = structuredClone(cfg); if (tk) { c.res = 1080; c.fps = 60; } const w = c.res, h = c.res * 16 / 9, files = [];
  try {
    for (let i = 0; i < n; i++) {
      const lab = n > 1 ? L('Vídeo ' + (i + 1) + ' de ' + n, 'Video ' + (i + 1) + ' of ' + n) : tk ? 'Preparando tu vídeo, de principio a fin.' : movil() ? 'Creando el vídeo. No salgas de esta página ni bloquees el móvil.' : 'Creando el vídeo. Puedes dejarlo trabajando.'; progreso(i / n, lab); let l = i ? [otra()] : serie ? serie.l : [{ id: run.id, seed: run.seed, speed: run.speed }]; const largo = i ? cfg.dur >= 60 : !!serie; if (i && cfg.dur && !largo) { const b = await encajar(l[0].id, l[0].seed, tok); if (b) l = [{ id: l[0].id, seed: b.seed, speed: b.speed }]; }
      const r = await exportarVideo({ pedir: (k, t) => { if (k && (!largo || t >= LARGO)) return null; const q = l[k] || (l[k] = otra()); return s => makeRun(q.id, q.seed, c, q.speed || 1, s); }, w, h, fps: c.fps, sound: soundOpt(), on: p => progreso((i + p) / n), stop: () => expo.stop }); files.push({ name: 'onemorebounce-' + (l.length > 1 ? 'serie' : l[0].id === 'lucha' && !i && run.sc.F ? 'lucha-' + run.sc.F.map(f => f.def.id).join('-vs-') : l[0].id) + '-' + l[0].seed.toString(36) + '.' + r.ext, blob: r.blob }); dbg.info = { ...r, blob: undefined, size: r.blob.size, l };
    }
  } catch (e) { if (String(e.message) === 'sin-codec' && !files.length) { progreso(null); expo = null; return grabarDirecto(); } if (String(e.message) !== 'cancelado') { console.error(e); toast(L('No se ha podido crear el vídeo', 'The video could not be made') + ' (' + String(e && e.message || e).slice(0, 90) + '). ' + L('Puedes grabarlo mientras se reproduce.', 'You can record it while it plays.'), 'Grabar', grabarDirecto); } if (!files.length) { cierraExpo(wasEnd); return; } }
  progreso(null); cierraExpo(wasEnd);
  if (tk) { const ok = /^(avc|hvc).*mp4a/.test(dbg.info.codec); tkLast = dbg.last = { ...files[0], cual, vol, msg: ok ? '' : 'Este navegador no usa el formato ideal para TikTok; Chrome o Edge lo hacen mejor.' }; return bajar(tkLast.name, tkLast.blob, tkLast.msg); }
  const f = files.length > 1 ? { name: 'onemorebounce-' + files.length + '-videos.zip', blob: await hacerZip(files) } : files[0]; lastBlob = dbg.last = f; await bajar(f.name, f.blob, /opus/.test(dbg.info.codec) ? 'Ojo: este navegador no ha podido crear el sonido en el formato de Instagram y TikTok, y allí puede salir mudo. Prueba con otro navegador.' : '');
}
function cierraExpo(wasEnd) { progreso(null); expo = null; last = performance.now(); if (ac && !paused && !document.hidden) ac.resume(); if (wasEnd) hud(true); else if (llena()) hud(true, 2600); cta(); }

/* sin codificador en el navegador: se graba mientras se ve */
async function grabarDirecto() {
  if (expo) return; audioOn(); if (ac && ac.state !== 'running') await Promise.race([ac.resume().catch(() => { }), new Promise(r => setTimeout(r, 1500))]); if (typeof MediaRecorder === 'undefined' || !cv.captureStream) return toast('Este navegador no puede crear vídeos. Usa pantalla completa y graba la pantalla.'); let rec; try { recDest = ac ? ac.createMediaStreamDestination() : null; if (recDest) Player.chain(ac).end.connect(recDest); fixed = [cfg.res, cfg.res * 16 / 9]; medida(); const o = ff; ff = 1; await new Promise(res => { expo = { live: true, stop: false, done: res }; repetir('grabar'); rec = grabadora(cv, recDest && recDest.stream, cfg.fps); toast('Grabando mientras se reproduce. No cambies de pestaña.'); }); ff = o; const r = await rec.end(); const f = { name: 'onemorebounce-' + run.id + '-' + run.seed.toString(36) + '.' + r.ext, blob: r.blob }; lastBlob = dbg.last = f; await bajar(f.name, f.blob); } catch (e) { console.error(e); toast('Este navegador no puede crear vídeos. Usa pantalla completa y graba la pantalla.'); } finally { expo = null; fixed = null; if (recDest) try { Player.chain(ac).end.disconnect(recDest); } catch (e) { } recDest = null; medida(); hud(true); $('#mask').classList.add('on'); }
}

/* ---------- guardados ---------- */
let favs = mem.get('rebota.favs', []).filter(f => MODE[f.id]); for (const f of favs) if (f.v10) viejas.add(f.seed); else if (!f.v12) viejas.add(-f.seed);
function favorito() { if (!run) return; const go = c => { const t = document.createElement('canvas'); t.width = 162; t.height = 252; const r = c.width / c.height, sh = c.height * .875, sw = Math.min(c.width, sh * 162 / 252); t.getContext('2d').drawImage(c, (c.width - sw) / 2, (c.height - sh) / 2, sw, sh, 0, 0, 162, 252); const { opt, look, own, ball, glow, trail, parts, shake, ins, song, gym, pad, pitch } = cfg; favs.unshift({ v12: 1, id: run.id, n: titulo(run), seed: run.seed, speed: run.speed, total, img: t.toDataURL('image/jpeg', .8), c: { opt: { [run.id]: opt[run.id] || {} }, look, own, ball, glow, trail, parts, shake, ins, song: song === -1 ? 0 : song, gym, pad, pitch, ...(MODE[run.id].gym ? { dur: cfg.dur } : {}) } }); favs = favs.slice(0, 30); mem.set('rebota.favs', favs); pintaFavs(); $('#bFav').setAttribute('aria-pressed', 'true'); toast('Añadida a tus favoritas.'); }; if ($('#bFav').getAttribute('aria-pressed') === 'true') { favs = favs.filter(f => f.id !== run.id || f.seed !== run.seed); mem.set('rebota.favs', favs); pintaFavs(); $('#bFav').setAttribute('aria-pressed', 'false'); return toast('Quitada de tus favoritas.'); } if (ended) { repinta(); go(cv); } else shot = go; }
function pintaFavs() { $('#favNone').hidden = favs.length > 0; $('#favs').replaceChildren(...favs.map((f, i) => el('div', { class: 'fav' }, el('img', { src: f.img, alt: '', loading: 'lazy' }), el('b', {}, f.n || MODE[f.id].n), el('button', { class: 'go', 'aria-label': L('Reproducir ', 'Play ') + tr(f.n || MODE[f.id].n), onclick: () => { const mez = cfg.song === -4 || cfg.mez; Object.assign(cfg, JSON.parse(JSON.stringify(f.c))); cfg.mez = mez && cfg.song !== -4;      // la favorita suena con lo suyo; en la siguiente tirada vuelve la mezcla
 cfg.opt = { ...cfg.opt }; alTaller(vistaDe(f.id), f.id); empezar(f.id, f.seed, f.speed, f.total); } }), el('button', { class: 'del', 'aria-label': 'Quitar', onclick: () => { favs.splice(i, 1); mem.set('rebota.favs', favs); pintaFavs(); } }, ico('tra'))))); }

/* ---------- modos ---------- */
const ZT = 1.014, pos = i => (i = MODES[i].h ?? MODES.slice(0, i).filter(m => m.h == null && m.p == null).length, [[i % 8, 8], [Math.floor(i / 8), 5]].map(([k, n]) => (k * ZT + (ZT - 1) / 2) / (n * ZT - 1) * 100 + '%').join(' '));
/* los modos con h tienen su miniatura en la tira modos2.webp (8 x 1), y los que llevan p, en modos3.webp o, desde el 12, en modos4.webp; desde el 24, en modos5.webp, y así cada doce (12 x 1) */
const mini = (m, i) => m.lucha ? (() => { const f = run && run.sc.F; return f ? 'background:url(' + caras[f[0].def.id] + ') 0 50%/50% no-repeat,url(' + caras[f[1].def.id] + ') 100% 50%/50% no-repeat,var(--s2)' : ''; })() : m.p != null ? 'background:url(modos' + (3 + Math.floor(m.p / 12)) + (m.p > 35 ? '.webp?v=21) ' : '.webp) ') + (m.p % 12 * ZT + (ZT - 1) / 2) / (12 * ZT - 1) * 100 + '% 50%/' + 1200 * ZT + '% 101.4% no-repeat' : m.h == null ? 'background-position:' + pos(i) : 'background:url(modos2.webp) ' + pos(i).split(' ')[0] + ' 50%/811.2% 101.4% no-repeat';
/* ---------- lucha: su propia página, con las bolas para elegir ---------- */
let caras = {}, hueco = 'a'; const duo = () => cfg.opt.lucha || {}, ponBola = (k, id) => { const o = { ...duo() }; if (id) o[k] = id; else delete o[k]; cfg.opt = { ...cfg.opt, lucha: o }; keep(); pintaLucha(); };
const caraDe = id => el('span', { class: 'cara', style: id ? 'background-image:url(' + (caras[id] || '') + ')' : null }, id ? null : ico('dado'));
function pintaLucha() {
  const o = duo(), hu = (k, t) => { const l = LUX[o[k]]; return el('div', { class: 'hueco' + (hueco === k ? ' on' : ''), style: '--c:' + (l ? l.css : 'var(--mu)') }, el('button', { class: 'elige', 'aria-pressed': String(hueco === k), 'aria-label': tr(t) + ': ' + (l ? tr(l.n) : L('al azar', 'random')) + L('. Pulsa para cambiarla', '. Press to change it'), onclick: () => { hueco = k; pintaLucha(); } }, caraDe(l && l.id), el('b', {}, l ? l.n : 'Al azar'), el('small', {}, l ? l.d : 'Una distinta en cada combate.')), l ? el('button', { class: 'suelta', onclick: () => { hueco = k; ponBola(k, null); } }, ico('dado'), 'Al azar') : null); };
  $('#duelo').replaceChildren(hu('a', 'Primera bola'), el('i', { class: 'vs' }, 'VS'), hu('b', 'Segunda bola'));
  $('#bolas').replaceChildren(...LU.map(l => el('button', { class: 'bola' + (o.a === l.id || o.b === l.id ? ' on' : ''), style: '--c:' + l.css, 'aria-pressed': String(o.a === l.id || o.b === l.id), onclick: () => { const k = hueco; hueco = k === 'a' ? 'b' : 'a'; ponBola(k, l.id); } }, caraDe(l.id), el('b', {}, l.n), el('small', {}, l.d))));
}
function pelear() { alTaller('lucha', 'lucha'); nueva(); }
$('#bPelea').onclick = pelear; $('#bAzar').onclick = () => { cfg.opt = { ...cfg.opt, lucha: { ...duo(), a: undefined, b: undefined } }; hueco = 'a'; pintaLucha(); pelear(); };

/* ---------- páginas ----------
   #inicio, #asmr, #bolas, #lucha y #favoritas. En ASMR, bolas y lucha primero sale la lista; al elegir se abre el taller (la animación y sus ajustes) encima: #asmr/cascada, #bolas/azar-6, #lucha/combate.
   vista: la página; taller: si se ve la animación; lista: de qué sección son los modos que hay a la vista. En el móvil el taller está siempre debajo y las listas son hojas */
const VISTAS = ['inicio', 'asmr', 'bolas', 'lucha', 'prueba', 'favoritas'], listas = v => v === 'asmr' || v === 'bolas' || v === 'prueba', alto = {};
const ruta = () => cfg.vista + '/' + (cfg.mode === 'lucha' ? 'combate' : cfg.mode === 'azar' ? 'azar' + (cfg.solo == null ? '' : '-' + cfg.solo) : cfg.mode);
const lee = () => { const [a, b = ''] = location.hash.slice(1).split('/'); return [{ simulador: 'bolas', modos: 'bolas' }[a] || (VISTAS.includes(a) ? a : 'inicio'), b]; };
/* lo que pide una dirección, si existe: [modo, apartado] */
const pide = (v, b) => { const z = /^azar(?:-(\d+))?$/.exec(b); return v === 'lucha' ? b ? ['lucha', null] : null : listas(v) ? z ? ['azar', z[1] && SUB[v][+z[1]] ? +z[1] : null] : MODE[b] && vistaDe(b) === v ? [b, null] : null : null; };
function ir(v, b = '') { if (expo) return; const h = '#' + v + (b ? '/' + b : ''); if (location.hash !== h) history.pushState(null, '', h); pon(v, b); }
function pon(v, b, vuelve) {
  alto[vista + taller] = scrollY; const m = movil(), q = pide(v, b), abre = v !== vista || !hoja(); vista = v; if (listas(v) && lista !== v) { lista = v; grupo = -1; pintaModos(); } if (edita) editar(false); taller = v !== 'inicio' && (m || !!q); viva(null); baja(); let otro = !run;
  if (q ? v + '/' + b !== ruta() : m && taller && !run && v !== 'favoritas' && v !== cfg.vista) { cfg.vista = v; [cfg.mode, cfg.solo] = q || [v === 'lucha' ? 'lucha' : 'azar', null]; keep(); bag = []; pintaAjustes(); otro = true; }
  pintaPagina(); if (m && taller && !q && abre) abrir(HOJA[v]);
  if (!taller) duerme(); else { medida(); if (otro) q && (ac || !quiet) ? arranca() : posada(); else { acento(run.look); if (dormida) { dormida = paused = false; if (ac) ac.resume(); last = performance.now(); pintaPausa(); } } }
  scrollTo({ top: vuelve && alto[v + taller] || 0, behavior: 'instant' });
}
/* elegir algo de una lista: se abre el taller con ello */
function alTaller(v, mode, solo = null) { alto[vista + taller] = scrollY; cfg.vista = vista = v; cfg.mode = mode; cfg.solo = solo; keep(); bag = []; taller = true; if (v !== 'lucha' && lista !== v) { lista = v; grupo = -1; pintaModos(); } viva(null); baja(); const h = '#' + ruta(); if (location.hash !== h) history.pushState(null, '', h); pintaPagina(); pintaAjustes(); medida(); scrollTo({ top: 0, behavior: 'instant' }); }
function arranca() { const l = { bolas: ['escapex', 'grow', 'classic', 'mandala', 'escape', 'fold'], asmr: ['pendulo', 'rueda', 'iris', 'tijera', 'cubo', 'derriba', 'helice', 'tritura', 'cucharas', 'silueta', 'fruta', 'cine', 'encaje', 'carrera', 'cuadro', 'copa', 'comida', 'dentro', 'mazorca', 'rondas', 'cascada', 'reloj', 'trampillas', 'fuente', 'molinos', 'doble', 'guillotinas', 'caracol', 'rodillo'] }[cfg.vista]?.filter(i => !fuera.has(i)) || []; nueva({ id: cfg.mode === 'azar' && cfg.solo == null && l.length ? l[rnd() % l.length] : undefined, quiet: !ac }); hud(true); }
/* sin ponerla en marcha: el fondo y el botón de empezar */
function posada() { const id = cfg.mode === 'azar' ? bolsa() : cfg.mode; run = G && makeRun(id, semilla(id), cfg, 1, sink); if (!run) return; ended = true; acento(run.look); $('#hName').textContent = $('#mNom span').textContent = titulo(run); medida(); fondo(); pintaModo(); pintaPausa(); $('#mask').classList.add('on'); hud(true); }
/* fuera del taller la animación espera, sin gastar ni sonar */
function duerme() { clearTimeout(chainT); if (run && !ended && !paused) { paused = dormida = true; if (ac) ac.suspend(); } }
function pintaPagina() {
  const m = movil(), l = cfg.mode === 'lucha', v = vista, h = $('#hModes'); B.dataset.v = v; B.classList.toggle('taller', taller); B.classList.toggle('plucha', l);
  $('#inicio').hidden = v !== 'inicio'; $('#simulador').hidden = !taller; $('#modos').hidden = m ? v === 'inicio' : !listas(v); $('#lucha').hidden = m ? v === 'inicio' : v !== 'lucha'; $('#favoritas').hidden = m ? v === 'inicio' : v !== 'favoritas';
  $('#mTit').textContent = { asmr: 'ASMR', bolas: 'Bolas', prueba: 'Prueba' }[lista]; h.lastChild.textContent = l ? 'Elegir' : 'Modos';
  for (const a of $$('claude-header nav a')) a.getAttribute('href') === '#' + v ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'); for (const b of $$('#mtabs button')) b.dataset.v === v ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current');
  for (const b of $$('.vuelve')) { b.hidden = taller || !run || cfg.vista !== v; b.textContent = L('Volver a ', 'Back to ') + (run ? run.id === 'lucha' ? L('la lucha', 'the fight') : tr(MODE[run.id].n) : ''); } portada(v === 'inicio');
}
$$('.vuelve').forEach(b => b.onclick = () => ir(...ruta().split('/')));
document.addEventListener('click', e => { const a = e.target.closest?.('a[href^="#"]'); if (!a || e.metaKey || e.ctrlKey || e.shiftKey) return; e.preventDefault(); ir(...a.getAttribute('href').slice(1).split('/')); });
addEventListener('popstate', () => { if (expo) return history.pushState(null, '', '#' + ruta()); if ($('#listo').open) $('#listo').close(); pon(...lee(), true); });

/* ---------- las listas de modos ---------- */
const elegir = (id, solo = null) => { alTaller(id === 'azar' ? lista : vistaDe(id), id, solo); nueva(); };
/* en ASMR, primero los de cubitos, y de ellos los más nuevos */
const ordena = l => lista === 'asmr' ? l.sort((a, b) => (b.cae || 0) - (a.cae || 0) || (a.cae ? b.p - a.p : 0)) : l;
function pintaModos() {
  const S = SUB[lista], todos = quedan(enSub(lista)), vivos = S.map((s, i) => i).filter(i => todos.some(S[i][1])); if (grupo >= 0 && !vivos.includes(grupo)) grupo = -1;
  $('#chips').replaceChildren(...(S.length ? [-1, ...vivos] : []).map(i => el('button', { 'aria-pressed': String(grupo === i), onclick: () => { grupo = i; pintaModos(); } }, i < 0 ? 'Todos' : S[i][0])));
  const c = ordena(todos.filter(enSub(lista, grupo < 0 ? null : grupo))).map(m => { const th = el('div', { class: 'th', style: mini(m, MODES.indexOf(m)) }), b = el('button', { class: 'card', 'data-id': m.id, onclick: () => edita ? quita(m, b) : elegir(m.id) }, th, el('span', { class: 'quita' }, ico('x')), el('h3', {}, m.n), el('p', {}, m.d)); b.addEventListener('pointerenter', e => e.pointerType === 'mouse' && !edita && viva(m.id, th)); b.addEventListener('pointerleave', () => viva(null)); return b; });
  const gy = grupo < 0 ? null : grupo; if (!edita && c.length > 1) c.unshift(el('button', { class: 'card azar', 'data-id': 'azar', 'data-solo': gy, onclick: () => elegir('azar', gy) }, el('div', { class: 'th' }, ico('dado')), el('h3', {}, 'Sorpresa'), el('p', {}, gy == null ? L('Cada clic, un modo distinto. Los ' + todos.length + ' van saliendo sin repetirse.', 'A different mode on every click. All ' + todos.length + ' come up before any repeats.') : L('Cada clic, otro modo de «' + S[gy][0] + '».', 'Every click, another mode from “' + tr(S[gy][0]) + '”.'))));
  if (!c.length) c.push(el('p', { class: 'vacio' }, 'Has eliminado todos los modos de esta sección. Con Editar puedes recuperarlos.')); $('#grid').replaceChildren(...c); $('#grid').classList.toggle('edita', edita); marca();
}
/* «Editar»: cada tarjeta enseña una X y, al pulsarla, el modo desaparece para siempre de este navegador. Queda un «Deshacer» por si se escapa el dedo, y «Recuperar» mientras se edita */
function editar(on) { edita = on; $('#bEdita').setAttribute('aria-pressed', String(on)); $('#bEdita span').textContent = on ? 'Listo' : 'Editar'; $('#borra').hidden = !on; viva(null); pintaRecu(); pintaModos(); }
function pintaRecu() { const n = [...fuera].filter(id => vistaDe(id) === lista).length, b = $('#bRecu'); b.hidden = !n; b.textContent = n === 1 ? L('Recuperar el eliminado', 'Bring back the deleted one') : L('Recuperar los ' + n + ' eliminados', 'Bring back all ' + n + ' deleted'); }
const guardaFuera = () => { mem.set('rebota.fuera', [...fuera]); bag = []; pintaRecu(); pintaTiras(); };
function quita(m, b) {
  if (b.classList.contains('fuera')) return; fuera.add(m.id); guardaFuera(); if (cfg.mode === m.id) { cfg.mode = 'azar'; cfg.solo = null; keep(); pintaAjustes(); }
  const sig = b.nextElementSibling || b.previousElementSibling; if (document.activeElement === b && sig) sig.focus({ preventScroll: true }); b.classList.add('fuera'); setTimeout(() => { b.remove(); if (!$('#grid .card')) pintaModos(); }, quiet ? 0 : 180);
  toast(L('«' + m.n + '» eliminado.', '“' + tr(m.n) + '” deleted.'), 'Deshacer', () => { fuera.delete(m.id); guardaFuera(); pintaModos(); });
}
$('#bEdita').onclick = () => editar(!edita); $('#bRecu').onclick = () => { for (const id of [...fuera]) if (vistaDe(id) === lista) fuera.delete(id); guardaFuera(); pintaModos(); };

/* ---------- inicio ---------- */
let sonido = false; const clips = () => $$('#trio .clip');
function portada(on) {
  for (const c of clips()) { const v = c.firstElementChild, ver = on && !quiet; v.muted = !sonido || c.dataset.s !== '0'; if (ver) v.play().catch(() => { }); else v.pause(); }
  if (on) { const R = document.documentElement.style; R.removeProperty('--a'); R.removeProperty('--b'); } else if (sonido) oir(false);
}
function oir(on) { sonido = on; const b = $('#oir'); b.setAttribute('aria-pressed', String(on)); b.lastElementChild.textContent = on ? 'Silenciar' : 'Escuchar'; b.querySelector('use').setAttribute('href', on ? '#alto' : '#mudo'); for (const c of clips()) { const v = c.firstElementChild; v.muted = !on || c.dataset.s !== '0'; if (on && !v.muted) v.play().catch(() => { }); } }
/* el vídeo elegido pasa al centro y los otros dos se quedan a los lados */
function centro(k) { const l = clips(), i = l.findIndex(c => c.dataset.c === k), n = l.length; if (i < 0 || l[i].dataset.s === '0') return; l.forEach((c, j) => c.dataset.s = (j - i + n) % n); $$('.via').forEach(a => a.classList.toggle('on', a.dataset.c === k)); oir(sonido); }
clips().forEach(c => c.onclick = () => c.dataset.s === '0' ? ir(c.dataset.c) : centro(c.dataset.c)); $('#oir').onclick = () => oir(!sonido);
$$('.via').forEach(a => { a.addEventListener('pointerenter', e => e.pointerType === 'mouse' && centro(a.dataset.c)); a.addEventListener('focus', () => centro(a.dataset.c)); });
$('#cal').innerHTML = Array.from({ length: 28 }, (_, i) => '<i' + (i % 2 || i % 7 === 2 ? ' class="si"' : '') + '></i>').join('');
/* una muestra de cada sección, sin los modos eliminados */
function pintaTiras() {
  const tira = (v, ids) => { const l = [...new Set([...ids.split(' ').map(i => MODE[i]).filter(Boolean), ...MODES.filter(enSub(v))])].filter(m => !fuera.has(m.id)).slice(0, 6); return l.map(m => { const th = el('div', { class: 'th', style: mini(m, MODES.indexOf(m)) }), a = el('a', { class: 'mini', href: '#' + v + '/' + m.id }, th, m.n); a.addEventListener('pointerenter', e => e.pointerType === 'mouse' && viva(m.id, th)); a.addEventListener('pointerleave', () => viva(null)); return a; }); };
  $('#tAsmr').replaceChildren(...tira('asmr', 'cubo pendulo rueda tijera iris helice')); $('#tBolas').replaceChildren(...tira('bolas', 'duroconos classic durotriple maces escapex duroiris'));
  $('#d1').replaceChildren(...[...tira('asmr', 'cascada tarros').slice(0, 2), ...tira('bolas', 'duroconos duroiris').slice(0, 2)].map(a => a.firstChild));
}
/* al pasar el ratón, la tarjeta cobra vida */
let vG = null, vR = null, vT = 0; const vC = document.createElement('canvas');
function viva(id, th) { clearTimeout(vT); vR = null; vC.remove(); if (!id || quiet || movil()) return; vT = setTimeout(() => { try { vG = vG || new Gfx(vC); } catch (e) { return; } vG.size(320, 320, true); vG.reset(); const r = makeRun(id, rnd(), { ...DEF, opt: {} }, 1, () => { }), warm = MODE[id].T * .3 / DT; let shown = false; vR = r; const f = () => { if (vR !== r) return; if (r.sc.prep && !r.sc.listo) { if (r.sc.falla) vR = null; else requestAnimationFrame(f); return; } const e = performance.now() + (r.n < warm ? 11 : 0); do { r.step(); r.step(); } while (r.n < warm && performance.now() < e && !r.sc.done); if (r.sc.done) { vR = null; vC.remove(); return; } vG.begin(r.look, 1); r.sc.draw(vG); vG.end(); if (!shown && (r.n > warm || r.n > 240)) { shown = true; th.append(vC); } requestAnimationFrame(f); }; f(); }, 130); }

/* ---------- ajustes ---------- */
let reT = 0; const cambio = () => { keep(); cta(); clearTimeout(reT); reT = setTimeout(() => { if (!run || expo) return; if (serie) { const l = serie.l; serie.i = serie.t = 0; empezar(l[0].id, l[0].seed, 1, 0, hoja()); } else if (cfg.dur) nueva({ id: run.id, seed: run.seed, quiet: hoja() }); else empezar(run.id, run.seed, 1, 0, hoja()); }, 220); };
let uid = 0;
function deslizador({ n, r: [a, b, s, u = ''], get, set, azar, live, f }) {
  const id = 'r' + (++uid), dec = (String(s).split('.')[1] || '').length, o = el('output', { for: id }), i = el('input', { type: 'range', id, min: a, max: b, step: s }), row = el('div', { class: 'row', 'data-q': n }, el('label', { for: id }, n), o); const p = () => { const v = get(), au = v === null || v === undefined, x = au ? (a + b) / 2 : v; row.classList.toggle('auto', au); i.value = x; i.style.setProperty('--v', (x - a) / (b - a) * 100 + '%'); o.textContent = au ? 'al azar' : f ? f(v) : num(+v, dec) + u; };
  i.oninput = () => { set(+i.value); p(); live ? (keep(), live()) : cambio(); }; if (azar) { const d = el('button', { class: 'rnd', title: 'Dejar al azar', 'aria-label': tr(n) + L(': dejar al azar', ': leave it random'), onclick: () => { set(null); p(); cambio(); } }, ico('dado')); row.append(d); } row.append(i); p(); return row;
}
function opciones({ n, c, get, set, azar, live }) { const box = el('div', { class: 'opts', role: 'group', 'aria-label': n }), row = el('div', { class: 'row', 'data-q': n + ' ' + c.map(x => x[0]).join(' ') }, el('span', { class: 'full' }, n), box), p = () => { const v = get() ?? null; box.replaceChildren(...(azar ? [['Al azar', null]] : []).concat(c).map(([t, k]) => el('button', { 'aria-pressed': String(v === k), class: k === null ? 'dado' : '', onclick: () => { set(k); p(); live ? (keep(), live()) : cambio(); } }, k === null ? ico('dado') : null, t))); }; p(); return row; }
function interruptor({ n, get, set, live }) { const b = el('button', { class: 'sw', role: 'switch', 'aria-label': n, 'aria-checked': String(!!get()) }); b.onclick = () => { set(!get()); b.setAttribute('aria-checked', String(!!get())); live ? (keep(), live()) : cambio(); }; return el('div', { class: 'row', 'data-q': n }, el('span', {}, n), el('span'), b); }
const abiertas = new Set(mem.get('rebota.sec', ['Modo', 'Física del modo']));
function seccion(n, ic, ...k) { const d = el('details', { 'data-s': n }, el('summary', {}, ico(ic), n), el('div', { class: 'body' }, ...k)); d.open = abiertas.has(n); d.ontoggle = () => { if ($('#find').value) return; d.open ? abiertas.add(n) : abiertas.delete(n); mem.set('rebota.sec', [...abiertas]); }; return d; }
const V = (k, extra = {}) => ({ get: () => cfg[k], set: v => cfg[k] = v, ...extra });

function pintaModo() { const c = $('#now'); if (!c || !run) return; $('#suena').textContent = L('Suena: ', 'Playing: ') + (run.snd.tema ? tr(run.snd.tema.n) + ' · ' + run.snd.tema.bpm + L(' golpes por minuto', ' beats per minute') : ownBuf ? L('tu audio', 'your audio') : run.snd.song ? tr(run.snd.song.n || midiName) : MODE[run.id].relax ? MODE[run.id].prueba ? L('sólo lo que se ve', 'just what you see') : L('sólo la arena', 'just the sand') : L('sonidos de rebote (', 'bounce sounds (') + tr(INSTR[run.snd.ins].n) + ')'); const m = MODE[run.id]; c.querySelector('.th').style.cssText = mini(m, MODES.indexOf(m)); c.querySelector('b').textContent = titulo(run); c.querySelector('span').textContent = m.d; $('#cv').setAttribute('aria-label', L('Animación ', 'Animation: ') + tr(m.n) + L('. Pulsa para ver otra distinta.', '. Press for a different one.')); if ($('#fisica')?.dataset.id !== run.id) pintaFisica(); }
function pintaFisica() { const b = $('#fisica'); if (!b || !run) return; const m = MODE[run.id], O = () => cfg.opt[m.id] || {}; b.dataset.id = m.id; b.replaceChildren(...m.o.map(o => { const get = () => O()[o.k], set = v => { const q = { ...O() }; if (v === null) delete q[o.k]; else q[o.k] = v; cfg.opt[m.id] = q; }; return o.r ? deslizador({ n: o.n, r: o.r, get, set, azar: true }) : opciones({ n: o.n, c: o.c, get, set, azar: true }); }), el('button', { class: 'btn', onclick: () => { cfg.opt[m.id] = {}; pintaFisica(); cambio(); } }, ico('dado'), 'Todo al azar')); }
function pintaAjustes() {
  uid = 0; const pal = el('div', { class: 'pal', role: 'group', 'aria-label': 'Paleta' }), own = el('div', { class: 'own' }), pp = () => { pal.replaceChildren(...LOOKS.map((K, i) => el('button', { 'aria-label': L('Paleta ', 'Palette ') + (i + 1), 'aria-pressed': String(cfg.look === i), style: 'background:' + K.bg[0], onclick: () => { cfg.look = cfg.look === i ? null : i; pp(); cambio(); } }, K.s.slice(0, 4).map(c => el('i', { style: 'background:' + c }))))); az.setAttribute('aria-pressed', String(cfg.look === null)); mi.setAttribute('aria-pressed', String(cfg.look === 'mio')); own.hidden = cfg.look !== 'mio'; if (cfg.look === 'mio') { cfg.own = cfg.own || { bg: '#141a33', s: ['#ff4d6d', '#ffb347', '#4ce0b3', '#38a3ff'] }; own.replaceChildren(...[['Fondo', cfg.own.bg, v => cfg.own.bg = v], ...cfg.own.s.map((c, i) => [L('Color ', 'Color ') + (i + 1), c, v => cfg.own.s[i] = v])].map(([n, c, f], i) => el('label', {}, el('input', { type: 'color', id: 'c' + i, value: c, oninput: e => { f(e.target.value); cambio(); } }), n))); } }, az = el('button', { class: 'dado', onclick: () => { cfg.look = null; pp(); cambio(); } }, ico('dado'), 'Al azar'), mi = el('button', { onclick: () => { cfg.look = 'mio'; pp(); cambio(); } }, 'Mis colores'); pp();
  const fmid = el('input', { type: 'file', accept: '.mid,.midi,audio/midi', hidden: '', id: 'fmid' }), faud = el('input', { type: 'file', accept: 'audio/*,video/mp4', hidden: '', id: 'faud' }), bmid = el('button', { class: 'btn', onclick: () => fmid.click() }, midi ? 'MIDI: ' + midiName : 'Cargar una melodía MIDI'), baud = el('button', { class: 'btn', onclick: () => faud.click() }, ownBuf ? 'Audio: ' + ownName : 'Usar mi propio audio');
  fmid.onchange = async () => { const f = fmid.files[0]; if (!f) return; try { midi = readMidi(await f.arrayBuffer()); midiName = f.name; cfg.song = -1; ownBuf = null; cambio(); pintaAjustes(); toast(L('Melodía cargada: ' + midi.length + ' notas.', 'Melody loaded: ' + midi.length + ' notes.')); } catch (e) { toast('No he podido leer ese MIDI. Prueba con otro archivo .mid.'); } };
  faud.onchange = async () => { const f = faud.files[0]; if (!f) return; audioOn(); try { ownBuf = await ac.decodeAudioData(await f.arrayBuffer()); ownName = f.name; pintaAjustes(); cambio(); toast(L('Audio cargado: ', 'Audio loaded: ') + num(ownBuf.duration) + ' s.'); } catch (e) { toast('No he podido leer ese audio. Prueba con un MP3, WAV o M4A.'); } };
  const otra = () => { if (ownBuf) { ownBuf = null; pintaAjustes(); } else verInstr(); cambio(); };      // elegir música quita el audio propio: sólo suena una cosa
  const songs = el('select', { class: 'btn full', id: 'songs', 'aria-label': 'Tipo de música', onchange: e => { cfg.song = +e.target.value; cfg.mez = false; otra(); } }, [['Mezcla: gym, piano o rebotes al azar', -4], ['Solo canciones de gym', 0], ['Solo piano, una pieza distinta cada vez', -2], ['Solo sonidos de rebote', -3], ...SONGS.map((s, i) => [s[0], i + 1]), ...(midi ? [[L('Tu MIDI: ', 'Your MIDI: ') + midiName, -1]] : [])].map(([n, v]) => el('option', { value: v }, n))); songs.value = cfg.song; const gymsel = el('select', { class: 'btn full', id: 'gyms', 'aria-label': 'Canción de gym', onchange: e => { cfg.gym = +e.target.value; cfg.song = 0; cfg.mez = false; songs.value = 0; otra(); } }, [['Al azar: una distinta cada vez', 0], ...TEMAS.map((x, i) => [tr(x.n) + ' · ' + x.bpm + ' bpm', i + 1])].map(([n, v]) => el('option', { value: v }, n))); gymsel.value = cfg.gym;
  const instr = opciones({ n: 'Instrumento', c: [['Marimba', 0], ['Kalimba', 1], ['Cajita de música', 2], ['Cristal', 3], ['Piano', 4], ['Handpan', 5], ['Arpa', 6]], ...V('ins'), azar: true }), verInstr = () => { instr.hidden = !cfg.song || !!ownBuf; }; verInstr();      // las canciones de gym y el audio propio no lo usan
  const arena = cfg.vista !== 'bolas' && cfg.vista !== 'lucha';      // en ASMR no hay bolas ni música: sobran esos ajustes
  const esDur = v => v >= 60 ? 'Más de 1 min' : v ? v + ' s' : 'Natural';
  $('#secs').replaceChildren(
    seccion('Modo', 'modosi', el('div', { class: 'now', id: 'now' }, el('div', { class: 'th' }), el('b'), el('span')), el('button', { class: 'btn', onclick: verModos }, cfg.mode === 'lucha' ? 'Elegir las bolas' : 'Cambiar de modo'), cfg.mode === 'lucha' ? null : el('div', { class: 'row', 'data-q': 'modo sorpresa al azar' }, el('span', {}, 'Un modo distinto en cada clic'), el('span'), el('button', { class: 'sw', role: 'switch', 'aria-label': 'Un modo distinto en cada clic', 'aria-checked': String(cfg.mode === 'azar'), onclick: e => { const on = cfg.mode !== 'azar'; cfg.solo = null; bag = []; cfg.mode = on ? 'azar' : run ? run.id : 'classic'; e.currentTarget.setAttribute('aria-checked', String(on)); keep(); marca(); direc(); } }))),
    seccion('Física del modo', 'fis', cfg.mode === 'lucha' || arena ? null : deslizador({ n: 'Tamaño de las bolas', r: [.4, 1, .05], ...V('tam'), f: v => Math.round(v * 100) + ' %' }), el('div', { class: 'body', id: 'fisica', style: 'padding:0' })),
    seccion('Colores', 'pal', el('div', { class: 'row', 'data-q': 'paleta colores fondo' }, el('span', { class: 'full' }, 'Paleta'), el('div', { class: 'opts' }, az, mi), pal, own), opciones({ n: 'Acabado de las bolas', c: [['Mate', 'mate'], ['Brillante', 'brillo'], ['Plano', 'plano']], ...V('ball'), azar: true })),
    seccion('Efectos', 'efe', ...[['Estelas', 'trail'], ['Brillo', 'glow'], ['Partículas', 'parts'], ['Temblor de cámara', 'shake']].map(([n, k]) => deslizador({ n, r: [0, 2, .1], ...V(k), f: v => Math.round(v * 100) + ' %' }))),
    seccion('Sonido', 'son', deslizador({ n: 'Volumen', r: [0, 1, .05], ...V('vol'), f: v => Math.round(v * 100) + ' %', live: () => { if (player) player.out.gain.value = Player.K * cfg.vol; } }), instr, el('div', { class: 'row', 'data-q': 'melodía canción midi' }, el('label', { class: 'full', for: 'songs' }, 'Tipo de música'), songs), el('div', { class: 'row', 'data-q': 'música canción gym gimnasio drop electrónica phonk techno hardstyle' }, el('label', { class: 'full', for: 'gyms' }, 'Canción de gym'), gymsel, el('p', { class: 'note full', id: 'suena' })), deslizador({ n: 'Tono', r: [-12, 12, 1], ...V('pitch'), f: v => (v > 0 ? '+' : '') + v }), bmid, fmid, baud, faud, ...(ownBuf ? [opciones({ n: 'Cada golpe toca', c: [['Tu sonido entero', 'golpe'], ['El siguiente trocito', 'trozos']], ...V('ownMode') }), el('button', { class: 'btn', onclick: () => { ownBuf = null; pintaAjustes(); cambio(); } }, 'Quitar mi audio')] : [])),
    seccion('Vídeo', 'cam', interruptor({ n: 'Texto en el vídeo', ...V('txt'), live: () => { cambiaFrase(); repetir(); } }), el('button', { class: 'btn', id: 'otraFrase', hidden: cfg.txt ? null : '', onclick: () => { cfg.fr++; keep(); cambiaFrase(); } }, ico('rep'), 'Otra frase'), opciones({ n: 'Duración', c: [0, 15, 20, 30, 40, 60].map(v => [esDur(v), v]), ...V('dur'), live: () => { total = 0; nueva(run ? { id: cfg.mode === 'azar' ? undefined : run.id } : {}); } }), opciones({ n: 'Tamaño', c: [['1080 × 1920', 1080], ['720 × 1280', 720], ['1440 × 2560', 1440]], ...V('res'), live: () => { lastBlob = null; cta(); } }), ...(movil() ? [] : [deslizador({ n: 'Vídeos de golpe', r: [1, 10, 1], ...V('many'), live: () => { lastBlob = null; cta(); } })]), interruptor({ n: 'Al acabar, empezar otra sola', ...V('chain'), live: () => { if (cfg.chain && ended) nueva(); } })), ...(movil() ? [seccion('Idioma', 'mundo', opciones({ n: 'Idioma de la página', c: [['Español', 'es'], ['English', 'en']], get: () => idioma(), set: v => ponIdioma(v), live: () => { } }))] : []),
    el('button', { class: 'btn', style: 'width:100%;margin-top:14px', onclick: () => { for (const k in DEF) cfg[k] = structuredClone(DEF[k]); if (cfg.vista === 'lucha') cfg.mode = 'lucha'; bag = []; midi = ownBuf = null; keep(); pintaAjustes(); direc(); cta(); nueva(); toast('Ajustes de fábrica.'); } }, 'Volver a los ajustes de fábrica'));
  pintaModo(); pintaFisica(); marca(); filtra();
}
/* la dirección sigue a lo que suena si se cambia desde los ajustes */
const direc = () => { if (taller && vista === cfg.vista) history.replaceState(null, '', '#' + ruta()); };
const marca = () => { $$('.card').forEach(c => c.setAttribute('aria-pressed', String(c.dataset.id === cfg.mode && (c.dataset.id !== 'azar' || cfg.vista === lista && (c.dataset.solo ?? null) == cfg.solo)))); };
const plano = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''); function filtra() { const f = plano($('#find').value.trim()); $$('#secs details').forEach(d => { const t = plano(d.dataset.s + ' ' + tr(d.dataset.s)); let any = false; d.querySelectorAll('[data-q]').forEach(r => { const ok = !f || t.includes(f) || plano(r.dataset.q + ' ' + r.textContent).includes(f); r.hidden = !ok; any = any || ok; }); d.hidden = !!f && !any && !t.includes(f); d.open = f ? !d.hidden : abiertas.has(d.dataset.s); }); } $('#find').oninput = filtra;

/* ---------- arranque ---------- */
try { caras = retratos(); } catch (e) { console.warn('retratos', e); } pintaLucha(); pintaAjustes(); pintaFavs(); pintaTiras(); pintaModos(); cta(); modoPagina(); requestAnimationFrame(cuadro);
/* al cambiar de idioma, lo que lleva datos dentro se vuelve a escribir; lo demás lo traduce idioma.js */
$('#idi').value = idioma(); $('#idi').onchange = e => ponIdioma(e.target.value); addEventListener('idioma', () => { $('#idi').value = idioma(); pintaLucha(); pintaAjustes(); pintaFavs(); pintaModos(); pintaRecu(); cta(); pintaPagina(); if (run) reloj(); });
setTimeout(() => { const f = run ? run.snd.ins : 0; Player.graba(); Tres.carga(); Player.warm([f, ...INSTR.map((_, i) => i).filter(i => i !== f)]); }, 300);

}
