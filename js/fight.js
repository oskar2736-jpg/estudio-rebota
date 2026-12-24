/* fight.js: combates entre dos bolas. Cada luchadora tiene un ataque propio que mejora durante el combate.
   LU es la lista de luchadoras; Lucha es la escena: caja, vida, armas, proyectiles, trampas y final.
   pw ajusta el daño de cada una para que casi cualquier pareja pueda ganar (sale de simular miles de combates); cada combate le suma un poco de suerte. */
'use strict';

const LU = [], LUX = {};
const lu = (id, en, n, d, col, pw, x) => { const o = { id, en, n, d, col: hex(col), css: col, pw, ...x }; LU.push(o); LUX[id] = o; };
const BR = 66;                                             // radio de una bola con el tamaño al 100 %
const blanco = [1, 1, 1], acero = hex('#dfe6f2'), acero2 = hex('#94a0b8'), madera = hex('#a8713f'), negro = hex('#15151b'), hielo = hex('#bdf0ff'), fuego = hex('#ff7a1a'), veneno = hex('#8cf03c');
const d1 = v => (Math.round(v * 10) / 10).toString();

/* sonido: suena una canción de gimnasio (beats.js) que dura lo que dure el combate, y los golpes van por encima.
   Dos compases de subida, drop, un respiro y otro drop; al caer una de las dos, la canción remata en ese instante */
class Pelea extends Ritmo {
  constructor(rng, sink, o = {}) {
    super(rng, sink, { tema: o.tema || rng.pick(TEMAS), pitch: o.pitch }); this.lb = {}; this.ug = -9; this.uv = 0; const D = 'D'.repeat(8), E = 'E'.repeat(8), P = this.plan = 'bb' + D + 'rbb' + E + 'bb' + D + 'bb' + E + E + D + E + D + E;
    this.n = P.length; this.fin = this.n * this.bar; this.drops = [...P].flatMap((c, i) => /[DE]/.test(c) && !/[DE]/.test(P[i - 1]) ? [i * this.bar] : []);
  }
  golpe(n, v = .7, x = 0, r = 1) { if (this.t - (this.lb[n] ?? -9) < .11 || (this.t - this.ug < .07 && v <= this.uv * 1.25)) return; this.lb[n] = this.ug = this.t; this.uv = v; this.emite({ n, v: clamp(v, .05, 1.3) * .8, p: x / 480, r }, 1); }
  pad() { const lim = this.t + .04; while (this.s <= this.n * 16 && this.s * this.paso < lim) this.toca(this.s++); }      // con poca antelación, para que el K.O. corte limpio
  acaba() { this.s = 1e9; this.gan = 1; this.remate(this.t); }
}

/* ---------- piezas de dibujo, en coordenadas de la bola: d hacia donde apunta, s a un lado ---------- */
const pt = (f, a, d, s = 0) => { const c = Math.cos(a), n = Math.sin(a); return [f.X + c * d - n * s, f.Y + n * d + c * s]; };
const pol = (g, f, a, l, c, al = 1) => { const x = [], y = []; for (const [d, s] of l) { const p = pt(f, a, d, s); x.push(p[0]); y.push(p[1]); } g.poly(x, y, x.length, c, al); };
const palo = (g, f, a, d0, d1, w, c, al = 1, s0 = 0, s1 = 0) => { const p = pt(f, a, d0, s0), q = pt(f, a, d1, s1); g.seg(p[0], p[1], q[0], q[1], w, c, al); };
const hoja = (g, f, a, d0, d1, w, c, al = 1) => { pol(g, f, a, [[d0 - 5, -w / 2 - 5], [d1 - w * .8, -w / 2 - 5], [d1 + 9, 0], [d1 - w * .8, w / 2 + 5], [d0 - 5, w / 2 + 5]], negro, al); pol(g, f, a, [[d0, -w / 2], [d1 - w * .8, -w / 2], [d1, 0], [d0, 0]], blanco, al); pol(g, f, a, [[d0, 0], [d1, 0], [d1 - w * .8, w / 2], [d0, w / 2]], c, al); };

/* ---------- luchadoras ---------- */
/* de hoja: giran con el arma por delante. bl(f) da los tramos que cortan: [ángulo, desde, hasta, grosor] */
lu('sword', 'SWORD', 'Espada', 'Cada corte pega más fuerte que el anterior.', '#ff4d5e', 1.533, {
  ini(f) { f.dmg = 4; f.w = 4.3; }, bl: f => [[f.a, f.r, f.r + 118 * f.k, 24]], did(f) { f.dmg += 1; }, stat: f => 'DAMAGE ' + f.dmg,
  art(g, f, a) { palo(g, f, a, f.r - 4, f.r + 24 * f.k, 15, madera); hoja(g, f, a, f.r + 24 * f.k, f.r + 118 * f.k, 25 * f.k, acero); palo(g, f, a, f.r + 22 * f.k, f.r + 22 * f.k, 13, hex('#ffc93c'), 1, -25 * f.k, 25 * f.k); }
});
lu('dagger', 'DAGGER', 'Daga', 'Corta y poco dañina, pero gira más rápido con cada golpe.', '#39e6a0', 4.297, {
  ini(f) { f.dmg = 2; f.w = 6; f.n = 0; }, mcd: f => 1.5 / f.w, bl: f => [[f.a, f.r, f.r + 70 * f.k, 20]], did(f) { f.w = Math.min(17, f.w + .8); }, stat: f => 'SPEED ' + d1(f.w / 6) + 'x',
  art(g, f, a) { palo(g, f, a, f.r - 2, f.r + 18 * f.k, 13, negro); hoja(g, f, a, f.r + 20 * f.k, f.r + 72 * f.k, 22 * f.k, acero); palo(g, f, a, f.r + 18 * f.k, f.r + 18 * f.k, 10, acero2, 1, -17 * f.k, 17 * f.k); }
});
lu('spear', 'SPEAR', 'Lanza', 'Su lanza se alarga con cada golpe que da.', '#ffc53d', 1.840, {
  ini(f) { f.dmg = 3.5; f.w = 3.6; f.l = 125; }, bl: f => [[f.a, f.r, f.r + f.l * f.k, 18]], did(f) { f.l = Math.min(300, f.l + 13); f.dmg += .5; }, stat: f => 'LENGTH ' + Math.round(f.l),
  art(g, f, a) { palo(g, f, a, f.r - 6, f.r + (f.l - 40) * f.k, 12, madera); hoja(g, f, a, f.r + (f.l - 48) * f.k, f.r + f.l * f.k, 32 * f.k, acero); }
});
lu('axe', 'AXE', 'Hacha', 'Lenta y pesada. Su tercer golpe es siempre crítico.', '#ff8a3c', 1.176, {
  ini(f) { f.dmg = 7; f.w = 2.9; f.n = 0; }, bl: f => [[f.a, f.r + 42 * f.k, f.r + 100 * f.k, 62 * f.k]], kb: 760, golpe: f => (f.n % 3 === 2 ? 2 : 1), did(f) { f.n++; f.dmg += .4; }, stat: f => f.n % 3 === 2 ? 'CRITICAL READY' : 'CRITICAL IN ' + (2 - f.n % 3),
  art(g, f, a) { const k = f.k, c = f.n % 3 === 2 ? hex('#ffe08a') : acero; palo(g, f, a, f.r - 6, f.r + 104 * k, 14, madera); pol(g, f, a, [[f.r + 58 * k, 0], [f.r + 34 * k, 48 * k], [f.r + 68 * k, 60 * k], [f.r + 106 * k, 46 * k], [f.r + 86 * k, 0], [f.r + 106 * k, -46 * k], [f.r + 68 * k, -60 * k], [f.r + 34 * k, -48 * k]], negro); pol(g, f, a, [[f.r + 62 * k, 0], [f.r + 42 * k, 43 * k], [f.r + 70 * k, 53 * k], [f.r + 98 * k, 42 * k], [f.r + 82 * k, 0], [f.r + 98 * k, -42 * k], [f.r + 70 * k, -53 * k], [f.r + 42 * k, -43 * k]], c); }
});
lu('scythe', 'SCYTHE', 'Guadaña', 'Envenena. El veneno se acumula y no se va nunca.', '#a35cff', 1.225, {
  ini(f) { f.dmg = 2; f.w = 3.7; f.n = 0; }, bl: f => [[f.a, f.r, f.r + 112 * f.k, 22], [f.a + .22, f.r + 96 * f.k, f.r + 104 * f.k, 40]], did(f, s, t) { f.n++; t.ven += .55 * f.pw; }, stat: f => 'POISON ' + f.n,
  art(g, f, a) { const k = f.k; palo(g, f, a, f.r - 6, f.r + 112 * k, 12, madera); for (const [e, c] of [[7, negro], [0, hex('#d9c8ff')]]) { g.rb(); for (let i = 0; i <= 9; i++) { const u = i / 9, p = pt(f, a + u * .62, f.r + (108 - u * u * 34) * k); g.rp(p[0], p[1], lerp(30, 3, u) * k + e, c); } g.re(); } }
});
lu('blades', 'TWIN BLADES', 'Cuchillas', 'Dos hojas opuestas: siempre hay una cerca.', '#4db8ff', 1.139, {
  ini(f) { f.dmg = 2.5; f.w = 4.6; }, bl: f => [[f.a, f.r, f.r + 82 * f.k, 22], [f.a + PI, f.r, f.r + 82 * f.k, 22]], did(f) { f.dmg += .5; }, stat: f => 'DAMAGE ' + d1(f.dmg),
  art(g, f, a) { for (const o of [0, PI]) { palo(g, f, a + o, f.r - 4, f.r + 16 * f.k, 13, negro); hoja(g, f, a + o, f.r + 16 * f.k, f.r + 84 * f.k, 23 * f.k, acero); } }
});
lu('hammer', 'HAMMER', 'Martillo', 'Deja aturdida a la rival, cada vez más tiempo.', '#8fa3c7', 1.606, {
  ini(f) { f.dmg = 5; f.w = 3.1; f.st = .45; }, bl: f => [[f.a, f.r + 66 * f.k, f.r + 92 * f.k, 88 * f.k]], kb: 640, did(f, s, t) { t.stun = Math.max(t.stun, f.st); f.st = Math.min(1.3, f.st + .09); s.S.golpe('punch', 1, f.x, .6); }, stat: f => 'STUN ' + d1(f.st) + 's',
  art(g, f, a) { const k = f.k; palo(g, f, a, f.r - 6, f.r + 70 * k, 15, madera); const p = pt(f, a, f.r + 82 * k); g.box(p[0], p[1], 62 * k, 108 * k, a, 12, negro); g.box(p[0], p[1], 50 * k, 96 * k, a, 8, acero2); g.box(p[0], p[1], 50 * k, 52 * k, a, 2, acero); }
});
lu('shield', 'SHIELD', 'Escudo', 'Bloquea, devuelve los disparos y embiste. El escudo crece.', '#3d7bff', 0.207, {
  ini(f) { f.dmg = 4; f.arc = .5; f.n = 0; f.seek = 420; }, up(f, s, dt) { f.a += clamp(angDiff(Math.atan2(f.f.y - f.y, f.f.x - f.x), f.a), -1.7 * dt, 1.7 * dt); }, fra: 1.7, tapa: (f, x, y) => Math.abs(angDiff(Math.atan2(y - f.y, x - f.x), f.a)) < f.arc,
  bloc(f, s) { f.n++; f.arc = Math.min(.72, f.arc + .008); f.dmg += .12; }, toca(f, s, t) { const m = f.def.tapa(f, t.x, t.y); s.hurt(t, m ? f.dmg : 2, f, { kb: m ? 720 : 300 }); }, stat: f => 'BLOCKS ' + f.n,
  art(g, f, a) { const R = f.r + 26 * f.k; g.arc(f.X, f.Y, R, 30 * f.k, a - f.arc, a + f.arc, negro); g.arc(f.X, f.Y, R, 19 * f.k, a - f.arc, a + f.arc, hex('#ffd45e')); }
});
/* a distancia: apuntan solas */
lu('bow', 'BOW', 'Arco', 'Cada dos flechas que aciertan, dispara una más.', '#7ddc4a', 0.454, {
  ini(f) { f.n = 1; f.h = 0; f.q = 0; f.cd = .7; f.seek = -60; }, up(f, s, dt) { apunta(f, dt, 5); if ((f.cd -= dt) <= 0) { f.cd = 1.45; f.q = f.n; f.qt = 0; } if (f.q > 0 && (f.qt -= dt) <= 0) { f.q--; f.qt = Math.min(.1, .7 / f.n); s.tiro(f, 'arrow', f.a + s.R.r(-.05, .05), 1250, 2.4, { r: 13 }); s.S.golpe('twang', .6, f.x, s.R.r(.9, 1.15)); } }, dio(f) { if (++f.h % 2 === 0) f.n = Math.min(5, f.n + 1); }, stat: f => 'ARROWS ' + f.n,
  art(g, f, a) { const k = f.k, R = 62 * k, o = f.r - 22 * k; g.rb(); for (let i = -8; i <= 8; i++) { const u = i / 8, p = pt(f, a, o + Math.cos(u * 1.25) * R * .95, Math.sin(u * 1.25) * R * 1.25); g.rp(p[0], p[1], 15 * k, madera); } g.re(); const p = pt(f, a, o + 18 * k, -R * 1.18), q = pt(f, a, o + 18 * k, R * 1.18); g.line(p[0], p[1], q[0], q[1], 4, blanco); palo(g, f, a, f.r + 4, f.r + 58 * k, 7, blanco); pol(g, f, a, [[f.r + 54 * k, -12], [f.r + 78 * k, 0], [f.r + 54 * k, 12]], acero); }
});
lu('shuriken', 'SHURIKEN', 'Shuriken', 'Sus estrellas rebotan en las paredes, cada vez más veces.', '#ff5fa8', 1.586, {
  ini(f) { f.n = 1; f.cd = .6; }, up(f, s, dt) { apunta(f, dt, 6); if ((f.cd -= dt) <= 0) { f.cd = 1.7; s.tiro(f, 'star', f.a + s.R.r(-.1, .1), 860, 4, { r: 27, bo: f.n, life: 4.5, va: 15 }); s.S.golpe('twang', .5, f.x, 1.7); } }, dio(f) { f.n = Math.min(5, f.n + 1); }, stat: f => 'BOUNCES ' + f.n,
  art(g, f, a) { const p = pt(f, a, f.r + 26 * f.k); estrella(g, p[0], p[1], 28 * f.k, a + f.t0 * 5, acero); }
});
lu('laser', 'LASER', 'Láser', 'Carga, apunta y suelta un rayo que cruza la caja.', '#ff3b6b', 1.463, {
  ini(f) { f.m = 0; f.cd = 1; f.an = 26; f.seek = -90; }, fij: f => f.m === 2,
  up(f, s, dt) { f.cd -= dt; if (f.m < 2) apunta(f, dt, f.m ? .9 : 5); else apunta(f, dt, .55); if (f.cd <= 0) { f.m = (f.m + 1) % 3; f.cd = [1.15, .5, .55][f.m]; if (f.m === 1) s.S.golpe('carga', .5, f.x); if (f.m === 2) { s.S.golpe('zap', 1, f.x, .7); s.shake(9); } if (f.m === 0) f.an = Math.min(90, f.an + 6); } f.lar = s.rayo(f.x, f.y, f.a); if (f.m === 2) { const t = f.f, c = Math.cos(f.a), n = Math.sin(f.a), q = (t.x - f.x) * c + (t.y - f.y) * n, e = Math.abs((t.y - f.y) * c - (t.x - f.x) * n); if (q > 0 && e < t.r + f.an / 2) s.hurt(t, 21 * dt, f, { q: 1, x: f.x, y: f.y }); s.barre(f, f.a, f.lar, f.an / 2); } }, stat: f => 'BEAM ' + Math.round(f.an),
  art(g, f, a) { const k = f.k; if (f.lar && f.vivo) { const p = pt(f, a, f.r + 30 * k), q = pt(f, a, Math.max(f.r + 30 * k, f.lar)); if (f.m === 1) g.line(p[0], p[1], q[0], q[1], 5, f.c, .75, .5); if (f.m === 2) { const w = f.an * (1 + .12 * Math.sin(f.t0 * 70)); g.seg(p[0], p[1], q[0], q[1], w * 1.7, f.c, .3, .8); g.seg(p[0], p[1], q[0], q[1], w, f.c, 1); g.seg(p[0], p[1], q[0], q[1], w * .45, blanco, 1); } } palo(g, f, a, f.r - 8, f.r + 32 * k, 40 * k, negro); palo(g, f, a, f.r - 6, f.r + 30 * k, 28 * k, acero2); const p = pt(f, a, f.r + 36 * k); g.disc(p[0], p[1], 11 * k, f.m === 1 ? blanco : f.c); }
});
lu('bomber', 'BOMBER', 'Bombardera', 'Lanza bombas con mecha. Cada explosión es más grande.', '#ff6a2b', 1.688, {
  ini(f) { f.R = 135; f.cd = .6; }, up(f, s, dt) { apunta(f, dt, 6); if ((f.cd -= dt) <= 0) { f.cd = 1.35; s.pon(f, 'bomb', f.x, f.y, { vx: Math.cos(f.a) * 620, vy: Math.sin(f.a) * 620, life: .95, R: f.R, r: 26 }); f.R = Math.min(230, f.R + 7); s.S.golpe('twang', .4, f.x, .6); } }, stat: f => 'BLAST ' + Math.round(f.R),
  art(g, f, a) { const p = pt(f, a, f.r + 26 * f.k); bomba(g, p[0], p[1], 27 * f.k, 0, a); }
});
lu('shotgun', 'SHOTGUN', 'Escopeta', 'De cerca destroza. El retroceso la manda hacia atrás.', '#d2a24c', 0.536, {
  ini(f) { f.n = 5; f.cd = .8; f.seek = 380; }, up(f, s, dt) { apunta(f, dt, 6); if ((f.cd -= dt) <= 0) { f.cd = 1.5; for (let i = 0; i < f.n; i++) s.tiro(f, 'pel', f.a + (i / (f.n - 1) - .5) * .75 + s.R.r(-.03, .03), s.R.r(1150, 1400), 2, { r: 12, life: .42, kb: 90 }); f.vx -= Math.cos(f.a) * 620; f.vy -= Math.sin(f.a) * 620; f.ret = 1; f.n = Math.min(9, f.n + .34); s.S.golpe('shot', .9, f.x); s.shake(4); } f.n = f.n; f.ret = Math.max(0, (f.ret || 0) - dt * 5); }, stat: f => 'PELLETS ' + Math.floor(f.n),
  art(g, f, a) { const k = f.k, o = -(f.ret || 0) * 22 * k; palo(g, f, a, f.r - 10 + o, f.r + 62 * k + o, 32 * k, negro); palo(g, f, a, f.r - 6 + o, f.r + 60 * k + o, 9 * k, acero2, 1, -7 * k, -7 * k); palo(g, f, a, f.r - 6 + o, f.r + 60 * k + o, 9 * k, acero2, 1, 7 * k, 7 * k); palo(g, f, a, f.r - 8 + o, f.r + 22 * k + o, 30 * k, madera); }
});
lu('missile', 'MISSILE', 'Misil', 'Sus cohetes persiguen a la rival hasta alcanzarla.', '#ff4040', 0.436, {
  ini(f) { f.n = 1; f.h = 0; f.cd = .8; f.seek = -80; }, up(f, s, dt) { apunta(f, dt, 4); if ((f.cd -= dt) <= 0) { f.cd = 1.8; for (let i = 0; i < f.n; i++) s.tiro(f, 'rocket', f.a + (i - (f.n - 1) / 2) * .6, 520, 6, { r: 20, hom: 2.5, life: 4.5, bo: 1, kb: 420, boom: 80 }); if (++f.h % 5 === 0) f.n = Math.min(3, f.n + 1); s.S.golpe('shot', .5, f.x, 1.4); } }, stat: f => 'ROCKETS ' + f.n,
  art(g, f, a) { const k = f.k; palo(g, f, a, f.r - 8, f.r + 44 * k, 46 * k, negro); palo(g, f, a, f.r - 6, f.r + 42 * k, 34 * k, hex('#5f6b52')); const p = pt(f, a, f.r + 52 * k); g.disc(p[0], p[1], 15 * k, f.c); }
});
lu('turret', 'TURRET', 'Torretas', 'Planta hasta tres torretas que disparan solas.', '#36d6d0', 1.716, {
  ini(f) { f.cd = .5; f.seek = -120; f.nt = 0; }, up(f, s, dt) { f.a += dt * 1.5; f.nt = s.Z.filter(z => z.o === f && z.k === 'tur').length; if ((f.cd -= dt) <= 0) { f.cd = 2.5; if (f.nt < 3) { s.pon(f, 'tur', f.x, f.y, { life: 99, r: 31, hp: 5, cd: .7, a: f.a }); s.S.golpe('clang', .4, f.x, .6); } } }, toca(f, s, t) { s.hurt(t, 1.5, f, { kb: 300 }); }, stat: f => 'TURRETS ' + f.nt,
  art(g, f, a) { for (let i = 0; i < 3; i++) palo(g, f, a + i * TAU / 3, f.r - 6, f.r + 16 * f.k, 20 * f.k, acero2); }
});
lu('lightning', 'LIGHTNING', 'Rayo', 'Suelta descargas al acercarse. Si tarda, se carga más.', '#ffe93b', 0.771, {
  ini(f) { f.q = 1; f.cd = .8; f.bt = 0; f.seek = 300; }, up(f, s, dt) { f.bt -= dt; f.q = Math.min(3, f.q + dt * .42); if ((f.cd -= dt) <= 0 && Math.hypot(f.f.x - f.x, f.f.y - f.y) < 400 * f.k + f.f.r) { const t = f.f; if (s.hurt(t, 3 * f.q, f, { x: f.x, y: f.y, kb: 160 })) t.stun = Math.max(t.stun, .16); f.bt = .22; f.bs = s.R.i(1, 1e6); f.bx = t.x; f.by = t.y; f.q = 1; f.cd = .95; s.S.golpe('zap', .9, f.x, 1.3); s.shake(6); } }, stat: f => 'CHARGE ' + d1(f.q) + 'x',
  art(g, f, a) { const k = f.k, n = f.vivo ? Math.floor(f.t0 * 24) : 3, r = new RNG(n * 7 + 5); for (let i = 0; i < 2 + f.q * 1.6; i++) { const b = r.r(TAU); chispa(g, f.X + Math.cos(b) * f.r, f.Y + Math.sin(b) * f.r, f.X + Math.cos(b + r.r(-.5, .5)) * (f.r + r.r(18, 20 + 14 * f.q) * k), f.Y + Math.sin(b + r.r(-.5, .5)) * (f.r + r.r(18, 20 + 14 * f.q) * k), r, 5, f.c, 3); } if (f.bt > 0) { const q = new RNG(f.bs + n); chispa(g, f.X, f.Y, f.bx, f.by, q, 26, f.c, 9); chispa(g, f.X, f.Y, f.bx, f.by, q, 36, blanco, 14); } }
});
lu('ice', 'ICE', 'Hielo', 'Enfría a la rival con carámbanos hasta congelarla entera.', '#8fe9ff', 0.614, {
  ini(f) { f.cd = .7; f.n = 0; f.seek = -40; }, up(f, s, dt) { apunta(f, dt, 5); if ((f.cd -= dt) <= 0) { f.cd = 1.3; for (const o of [-.2, 0, .2]) s.tiro(f, 'ice', f.a + o, 900, 1.8, { r: 16, kb: 60 }); s.S.golpe('tick', .8, f.x, .8); } }, dio(f, s, t) { t.frio += .2; if (t.frio >= 1) { t.frio = 0; t.stun = Math.max(t.stun, 1); t.hie = 1; f.n++; s.hurt(t, 4, f, {}); s.S.golpe('shatter', .8, t.x); } }, stat: f => 'FREEZES ' + f.n,
  art(g, f, a) { for (let i = 0; i < 6; i++) { const b = i * TAU / 6 + a; pol(g, f, b, [[f.r - 5, -13 * f.k], [f.r + (i ? 24 : 42) * f.k, 0], [f.r - 5, 13 * f.k]], i % 2 ? blanco : hielo); } }
});
lu('fire', 'FIRE', 'Fuego', 'Escupe bolas de fuego que queman. Cada vez salen más.', '#ff5a1f', 0.861, {
  ini(f) { f.cd = .6; f.n = 1; f.h = 0; f.v = 1.05; }, up(f, s, dt) { apunta(f, dt, 6); if ((f.cd -= dt) <= 0) { f.cd = 1.4; for (let i = 0; i < f.n; i++) s.tiro(f, 'llama', f.a + (i - (f.n - 1) / 2) * .3, 820, 2.2, { r: 25, kb: 160 }); s.S.golpe('blast', .4, f.x, 1.8); } }, dio(f, s, t) { t.que = Math.max(t.que, 1.1); if (++f.h % 3 === 0) f.n = Math.min(4, f.n + 1); }, toca(f, s, t) { t.que = 1.6; s.hurt(t, 2, f, { kb: 380 }); s.S.golpe('blast', .4, f.x, 1.7); }, stat: f => 'FIREBALLS ' + f.n,
  art(g, f, a) { const t = f.t0 * 9; for (let i = 0; i < 14; i++) pol(g, f, i * TAU / 14 + f.t0 * .7, [[f.r - 10, -17 * f.k], [f.r + (25 + 9 * Math.sin(t + i * 2.3)) * f.k, 0], [f.r - 10, 17 * f.k]], i % 2 ? hex('#ffb02e') : fuego); }
});
/* cuerpo a cuerpo */
lu('boxer', 'BOXER', 'Boxeadora', 'Acelera con cada pared que toca. A más velocidad, más daño.', '#ff2f4f', 0.923, {
  ini(f) { f.seek = 420; f.v = 1; f.pu = 0; }, up(f, s, dt) { apunta(f, dt, 9); f.pu = Math.max(0, f.pu - dt * 5); }, pared(f) { f.v = Math.min(1.9, f.v + .035); }, toca(f, s, t) { f.pu = 1; s.hurt(t, 3.2 * f.v, f, { kb: 520 }); }, stat: f => 'SPEED ' + d1(f.v) + 'x',
  art(g, f, a) { for (const o of [-1, 1]) { const e = f.r + (12 + (o > 0 ? f.pu : f.pu * .5) * 30) * f.k, p = pt(f, a + o * .52, e); g.disc(p[0], p[1], 31 * f.k, negro); g.ball(p[0], p[1], 26 * f.k, hex('#e0203f')); const q = pt(f, a + o * .52 - o * .3, e - 6 * f.k); g.disc(q[0], q[1], 10 * f.k, hex('#e0203f')); } }
});
lu('vampire', 'VAMPIRE', 'Vampira', 'Muerde y se queda con la vida que quita.', '#c81e4b', 1.211, {
  ini(f) { f.seek = 560; f.n = 0; }, up(f, s, dt) { apunta(f, dt, 8); }, toca(f, s, t) { const h = Math.min(t.hp, 4 * f.pw * s.rab); if (s.hurt(t, 4, f, { kb: 420 })) { f.n += h * .7; s.cura(f, h * .7); } }, stat: f => 'STOLEN ' + Math.round(f.n),
  art(g, f, a) { const k = f.k, al = Math.sin(f.t0 * 9) * .18; for (const o of [-1, 1]) { const b = -PI / 2 + o * (1.05 + al); pol(g, f, b, [[f.r - 16, -o * 20 * k], [f.r + 62 * k, -o * 34 * k], [f.r + 38 * k, 0], [f.r + 50 * k, o * 26 * k], [f.r + 14 * k, o * 24 * k], [f.r - 16, o * 22 * k]], hex('#5a1030')); } },
  cara(g, f) { for (const o of [-1, 1]) { const x = f.X + o * 17 * f.k, y = f.Y + f.r * .5; g.poly([x - 9 * f.k, x + 9 * f.k, x], [y, y, y + 24 * f.k], 3, blanco); } }
});
lu('spikes', 'SPIKES', 'Pinchos', 'Cada golpe que recibe le afila más las púas.', '#9be15d', 1.215, {
  ini(f) { f.dmg = 3; f.seek = 300; f.gi = 1; }, up(f, s, dt) { f.a += dt * 1.6; }, sufre(f, s, d, t, q) { if (!q) f.dmg = Math.min(12, f.dmg + .35); }, toca(f, s, t) { s.hurt(t, f.dmg, f, { kb: 480 }); }, stat: f => 'SPIKES ' + d1(f.dmg),
  art(g, f, a) { const l = (14 + f.dmg * 3.4) * f.k; for (let i = 0; i < 12; i++) pol(g, f, a + i * TAU / 12, [[f.r - 6, -13 * f.k], [f.r + l, 0], [f.r - 6, 13 * f.k]], i % 2 ? acero : acero2); }
});
lu('clones', 'CLONES', 'Clones', 'Saca copias pequeñas que atacan por su cuenta.', '#58a6ff', 1.679, {
  ini(f) { f.cd = .3; f.seek = -60; f.nm = 0; }, up(f, s, dt) { f.nm = s.M.filter(m => m.o === f).length; if ((f.cd -= dt) <= 0) { f.cd = 1.8; if (f.nm < 4) { const b = s.R.r(TAU); s.M.push({ o: f, x: f.x, y: f.y, px: f.x, py: f.y, vx: Math.cos(b) * 520, vy: Math.sin(b) * 520, r: 29 * f.k, hp: 4, cd: .3, t: 0 }); s.S.golpe('pop', .7, f.x); } } }, toca(f, s, t) { s.hurt(t, 1.5, f, { kb: 300 }); }, stat: f => 'CLONES ' + f.nm,
  art(g, f, a) { for (let i = 0; i < 3; i++) { const p = pt(f, f.t0 * 1.6 + i * TAU / 3, f.r + 20 * f.k); g.disc(p[0], p[1], 14 * f.k, negro); g.ball(p[0], p[1], 11 * f.k, f.c); } }
});
lu('hole', 'BLACK HOLE', 'Agujero negro', 'Abre agujeros que se tragan a la rival.', '#8a4dff', 1.352, {
  ini(f) { f.cd = 1; f.R = 175; f.seek = -60; }, up(f, s, dt) { f.a += dt * 2; if ((f.cd -= dt) <= 0) { f.cd = 3.6; const t = f.f; s.pon(f, 'hole', clamp(t.x + t.vx * .25, -s.A * .7, s.A * .7), clamp(t.y + t.vy * .25, s.cy - s.A * .7, s.cy + s.A * .7), { life: 2.4, r: 30, R: f.R }); f.R = Math.min(300, f.R + 14); s.S.golpe('carga', .7, f.x, .55); } }, toca(f, s, t) { s.hurt(t, 1.5, f, { kb: 300 }); }, stat: f => 'PULL ' + Math.round(f.R),
  art(g, f, a) { for (const o of [0, PI]) { g.rb(); for (let i = 0; i <= 14; i++) { const u = i / 14, p = pt(f, a + o + u * 2.2, f.r + (6 + u * 26) * f.k); g.rp(p[0], p[1], lerp(15, 2, u) * f.k, mixL(f.c, blanco, u * .5)); } g.re(); } }
});
lu('ghost', 'GHOST', 'Fantasma', 'Desaparece, no se le puede dar, y aparece por la espalda.', '#dfe3ff', 0.526, {
  ini(f) { f.cd = 1.3; f.m = 0; f.dmg = 6; f.n = 0; }, fan: f => f.m === 1, up(f, s, dt) { apunta(f, dt, 8); f.sl = Math.max(0, (f.sl || 0) - dt * 4); if ((f.cd -= dt) <= 0) { const t = f.f; if (f.m === 0) { f.m = 1; f.cd = .8; s.S.golpe('whoosh', .5, f.x, 1.9); } else { f.m = 0; f.cd = 1.55; const b = Math.atan2(t.vy, t.vx) + PI + s.R.r(-.5, .5), d = t.r + f.r + 26, [x, y] = s.dentro(t.x + Math.cos(b) * d, t.y + Math.sin(b) * d, f.r); s.fx.wave(f.x, f.y, 20, 100, 8, f.c, .4); f.x = f.px = x; f.y = f.py = y; f.a = Math.atan2(t.y - y, t.x - x); f.sl = 1; if (s.hurt(t, f.dmg, f, { kb: 640, x, y })) { f.dmg += .8; f.n++; } } } }, stat: f => 'AMBUSH ' + d1(f.dmg),
  art(g, f, a, al) { const k = f.k, t = f.t0 * 6; for (let i = -2; i <= 2; i++) g.disc(f.X + i * f.r * .4, f.Y + f.r * .72 + Math.sin(t + i * 1.7) * 7 * k, f.r * .3, f.c, al); if (f.sl > 0) { g.rb(); for (let i = 0; i <= 12; i++) { const u = i / 12, p = pt(f, a - 1.1 + 2.2 * u, f.r + 48 * k); g.rp(p[0], p[1], Math.sin(PI * u) * 34 * k * f.sl, blanco, f.sl); } g.re(); } }
});
lu('saws', 'SAWS', 'Sierras', 'Le orbitan sierras. Cada cuatro cortes gana otra.', '#ff9f43', 1.742, {
  ini(f) { f.n = 2; f.h = 0; f.w = 3.4; f.cs = []; f.seek = 280; }, up(f, s, dt) { f.a += f.w * dt; const t = f.f; for (let i = 0; i < f.n; i++) { f.cs[i] = (f.cs[i] || 0) - dt; const b = f.a + i * TAU / f.n, x = f.x + Math.cos(b) * (f.r + 66 * f.k), y = f.y + Math.sin(b) * (f.r + 66 * f.k); if (f.cs[i] <= 0 && Math.hypot(x - t.x, y - t.y) < t.r + 26 * f.k) { f.cs[i] = .42; if (s.hurt(t, 2.1, f, { kb: 130, x, y })) { s.S.golpe('clang', .5, x, 1.5); if (++f.h % 4 === 0 && f.n < 5) f.n++; } } for (const m of s.M) if (m.o !== f && Math.hypot(x - m.x, y - m.y) < m.r + 24 * f.k) m.hp = 0; } }, stat: f => 'SAWS ' + f.n,
  art(g, f, a) { for (let i = 0; i < f.n; i++) { const p = pt(f, a + i * TAU / f.n, f.r + 66 * f.k); disco(g, p[0], p[1], 27 * f.k, f.t0 * 15); } }
});
lu('boomerang', 'BOOMERANG', 'Bumerán', 'Va, vuelve y crece cada vez que acierta.', '#2ee6c5', 1.153, {
  ini(f) { f.cd = .5; f.b = 24; f.fu = 0; }, up(f, s, dt) { apunta(f, dt, 6); if (!f.fu && (f.cd -= dt) <= 0) { f.fu = 1; f.cd = .35; s.tiro(f, 'boom', f.a, 1150, 3.6, { r: f.b, life: 9, va: 16, per: 1, bo: 99 }); s.S.golpe('twang', .6, f.x, .8); } }, dio(f) { f.b = Math.min(62, f.b + 2.6); }, stat: f => 'SIZE ' + Math.round(f.b),
  art(g, f, a) { if (!f.fu) { const p = pt(f, a, f.r + 20 * f.k); bumeran(g, p[0], p[1], f.b * f.k, a + PI / 2, f.c); } }
});
lu('spider', 'SPIDER', 'Araña', 'Teje telarañas que frenan. En ellas muerde el doble.', '#6b5bd6', 1.139, {
  ini(f) { f.cd = .3; f.seek = 460; f.nw = 0; }, up(f, s, dt) { apunta(f, dt, 7); if ((f.cd -= dt) <= 0) { f.cd = 2.4; const l = s.Z.filter(z => z.o === f && z.k === 'web'); f.nw = Math.min(3, l.length + 1); if (l.length > 2) l[0].life = Math.min(l[0].life, l[0].t + .2); s.pon(f, 'web', f.x, f.y, { life: 11, r: 115, a: s.R.r(TAU) }); } }, toca(f, s, t) { const m = t.red > 0; if (s.hurt(t, m ? 7 : 3.5, f, { kb: 380 })) t.ven += .06; }, stat: f => 'WEBS ' + f.nw,
  art(g, f, a) { const k = f.k; for (const o of [-1, 1]) for (let i = 0; i < 4; i++) { const b = a + o * (.65 + i * .5), m = Math.sin(f.t0 * 14 + i * 1.9 + o) * .1, p = pt(f, b, f.r - 6), q = pt(f, b + m, f.r + 30 * k), z = pt(f, b + m + o * .16, f.r + 54 * k); g.seg(p[0], p[1], q[0], q[1], 11 * k, hex('#40337f')); g.seg(q[0], q[1], z[0], z[1], 8 * k, hex('#40337f')); } }
});
lu('clock', 'CLOCK', 'Reloj', 'Para el tiempo y aprovecha para embestir.', '#f2d06b', 1.066, {
  ini(f) { f.cd = 2; f.seek = 260; f.dmg = 7; }, up(f, s, dt) { f.cd -= dt; const t = f.f; if (f.cd <= 0 && s.para <= 0) { f.cd = 3.7; s.para = 1.05; s.quien = t; s.S.golpe('carga', .6, f.x, 1.3); s.fx.wave(f.x, f.y, 40, 900, 16, f.c, .6); } if (s.para > 0 && s.quien === t) { const d = Math.atan2(t.y - f.y, t.x - f.x); f.vx = Math.cos(d) * 980; f.vy = Math.sin(d) * 980; f.v = 1.6; } else f.v = 1; }, toca(f, s, t) { const m = s.para > 0 && s.quien === t; if (s.hurt(t, m ? f.dmg : 2.2, f, { kb: 600 }) && m) { f.dmg += .8; s.para = 0; s.S.golpe('punch', 1, f.x, .8); } }, stat: f => f.cd > 0 && f.vivo ? 'STOPS TIME IN ' + Math.ceil(f.cd) : 'TIME STOP',
  art(g, f, a) { g.ring(f.X, f.Y, f.r + 10 * f.k, 14 * f.k, hex('#8a6a22')); for (let i = 0; i < 12; i++) palo(g, f, i * TAU / 12, f.r + 5 * f.k, f.r + 15 * f.k, 5 * f.k, blanco); palo(g, f, f.t0 * 2 - PI / 2, f.r * .72, f.r + 6 * f.k, 9 * f.k, negro); }
});
lu('hook', 'HOOK', 'Gancho', 'Engancha a la rival, tira de ella y la estampa.', '#4fd07a', 0.728, {
  ini(f) { f.cd = 1; f.m = 0; f.seek = 160; f.n = 0; f.dmg = 5; }, up(f, s, dt) { const t = f.f; if (f.m === 0) { apunta(f, dt, 6); if ((f.cd -= dt) <= 0) { f.m = 1; f.d = f.r + 30; f.s = 1; s.S.golpe('twang', .7, f.x, .7); } } else if (f.m === 1) { f.d += f.s * 1700 * dt; const [x, y] = [f.x + Math.cos(f.a) * f.d, f.y + Math.sin(f.a) * f.d]; if (f.s > 0 && Math.hypot(x - t.x, y - t.y) < t.r + 20) { if (s.hurt(t, 2.5, f, { x, y })) { f.m = 2; f.tt = 1; s.S.golpe('clang', .7, x, .8); } else f.s = -1; } else if (f.d > 720 * f.k || s.sale(x, y, 4)) f.s = -1; if (f.d < f.r + 30) { f.m = 0; f.cd = 1.15; } } else { const d = Math.hypot(t.x - f.x, t.y - f.y) || 1; f.a = Math.atan2(t.y - f.y, t.x - f.x); f.d = d; t.vx = -Math.cos(f.a) * 1250; t.vy = -Math.sin(f.a) * 1250; if ((f.tt -= dt) <= 0) { f.m = 0; f.cd = 1.2; } } }, toca(f, s, t) { if (f.m === 2) { f.m = 0; f.cd = 1.2; if (s.hurt(t, f.dmg, f, { kb: 1150 })) { f.n++; f.dmg += .7; s.S.golpe('punch', 1, f.x, .8); } } else s.hurt(t, 1.6, f, { kb: 300 }); }, stat: f => 'SLAMS ' + f.n,
  art(g, f, a) { const k = f.k, d = f.m ? f.d : f.r + 34 * k; for (let i = f.r; i < d - 12; i += 19) { const p = pt(f, a, i); g.ring(p[0], p[1], 7 * k, 5 * k, acero2); } const p = pt(f, a, d); g.arc(p[0], p[1], 19 * k, 13 * k, a - 2.2, a + 1.2, negro); g.arc(p[0], p[1], 19 * k, 8 * k, a - 2.2, a + 1.2, acero); }
});
lu('giant', 'GIANT', 'Gigante', 'Crece con cada pared que toca y aplasta con su peso.', '#ff7bd0', 1.666, {
  ini(f) { f.seek = 300; f.gr = 1; f.v = .92; }, pared(f, s) { f.gr = Math.min(2.5, f.gr + .035); f.r = f.r0 * f.gr; }, sufre(f, s, d, t, q) { if (!q) { f.gr = Math.max(1, f.gr - .02); f.r = f.r0 * f.gr; } }, toca(f, s, t) { s.hurt(t, 2.6 * f.gr * f.gr, f, { kb: 420 + 220 * f.gr }); if (f.gr > 1.5) s.shake(10); }, stat: f => 'SIZE ' + d1(f.gr) + 'x',
  art(g, f, a) { g.ring(f.X, f.Y, f.r + 5 * f.k, 10 * f.k, mixL(f.c, blanco, .55)); }
});

function apunta(f, dt, w) { f.a += clamp(angDiff(Math.atan2(f.f.y - f.y, f.f.x - f.x), f.a), -w * dt, w * dt); }
function chispa(g, x0, y0, x1, y1, r, am, c, n) { g.rb(); const L = Math.hypot(x1 - x0, y1 - y0) || 1, a = -(y1 - y0) / L, b = (x1 - x0) / L; for (let i = 0; i <= n; i++) { const u = i / n, o = i && i < n ? r.r(-am, am) : 0; g.rp(lerp(x0, x1, u) + a * o, lerp(y0, y1, u) + b * o, 5, c); } g.re(false, .5); }
function estrella(g, x, y, r, a, c) { for (const [k, q] of [[1.2, negro], [1, c]]) { const X = [], Y = []; for (let i = 0; i < 8; i++) { const R = r * k * (i % 2 ? .38 : 1), b = a + i * PI / 4; X.push(x + Math.cos(b) * R); Y.push(y + Math.sin(b) * R); } g.poly(X, Y, 8, q); } g.disc(x, y, r * .17, negro); }
function disco(g, x, y, r, a) { const X = [], Y = []; for (let i = 0; i < 20; i++) { const R = r * (i % 2 ? .78 : 1.08), b = a + i * TAU / 20; X.push(x + Math.cos(b) * R); Y.push(y + Math.sin(b) * R); } g.disc(x, y, r * 1.16, negro, .55); g.poly(X, Y, 20, acero); g.disc(x, y, r * .5, acero2); g.disc(x, y, r * .2, negro); }
function bumeran(g, x, y, r, a, c) { for (const [e, q] of [[9, negro], [0, c]]) { g.rb(); for (const b of [-1.15, 0, 1.15]) { const R = b ? r * 1.15 : 0; g.rp(x + Math.cos(a + b) * R - Math.cos(a) * r * .3, y + Math.sin(a + b) * R - Math.sin(a) * r * .3, r * .55 + e, q); } g.re(); for (const b of [-1.15, 0, 1.15]) { const R = b ? r * 1.15 : 0; g.disc(x + Math.cos(a + b) * R - Math.cos(a) * r * .3, y + Math.sin(a + b) * R - Math.sin(a) * r * .3, (r * .55 + e) / 2, q); } } }
function bomba(g, x, y, r, u, a) { const p = u > 0 && Math.sin(u * u * 40) > .2; g.disc(x, y, r + 4, blanco, .55); g.ball(x, y, r, p ? hex('#ff4a3a') : hex('#2a2a36')); g.disc(x - r * .32, y - r * .34, r * .2, blanco, .7); g.seg(x + r * .55, y - r * .8, x + r * .85, y - r * 1.2, 6, madera); g.disc(x + r * .9, y - r * 1.28, 7, hex('#ffd23c')); g.glow(x + r * .9, y - r * 1.28, 30, hex('#ffb02e'), .7); }

/* ajuste fino de fuerza para que cualquiera pueda ganar a cualquiera */
const AJ = { sword: 0.8, dagger: 0.81, spear: 0.77, axe: 0.835, scythe: 0.84, blades: 0.71, hammer: 0.857, shield: 3.6, bow: 1.51, shuriken: 1.13, laser: 0.875, bomber: 0.92, shotgun: 1.05, missile: 1.295, turret: 0.86, lightning: 0.985, ice: 1.1, fire: 0.6, boxer: 1.15, vampire: 0.9, spikes: 0.88, clones: 0.8, hole: 0.693, ghost: 0.955, saws: 0.98, boomerang: 0.98, spider: 0.925, clock: 0.95, hook: 0.855, giant: 0.905 };

/* distancia entre un punto y un tramo, y si dos tramos se cruzan o casi */
function dSeg(px, py, x1, y1, x2, y2) { const dx = x2 - x1, dy = y2 - y1, u = clamp(((px - x1) * dx + (py - y1) * dy) / (dx * dx + dy * dy || 1)); return Math.hypot(px - x1 - dx * u, py - y1 - dy * u); }
function dSegs(a, b) { const o = (x1, y1, x2, y2, x, y) => (x2 - x1) * (y - y1) - (y2 - y1) * (x - x1), [p, q, r, s] = a, [t, u, v, w] = b; if (o(p, q, r, s, t, u) * o(p, q, r, s, v, w) < 0 && o(t, u, v, w, p, q) * o(t, u, v, w, r, s) < 0) return 0; return Math.min(dSeg(p, q, t, u, v, w), dSeg(r, s, t, u, v, w), dSeg(t, u, p, q, r, s), dSeg(v, w, p, q, r, s)); }

/* ---------- el combate ---------- */
class Lucha extends Scene {
  static looks = 'd';
  init() {
    const R = this.R, L = this.L, ids = LU.map(l => l.id), sano = v => LUX[v] ? v : null, a0 = R.pick(ids), b0 = R.pick(ids), a = sano(this.O.a) || a0; let b = sano(this.O.b) || b0; if (!sano(this.O.b) && b === a) b = ids[(ids.indexOf(b) + 1 + R.i(0, ids.length - 2)) % ids.length]; if (!sano(this.O.a) && sano(this.O.b) && a === b) return this.empieza(ids[(ids.indexOf(a) + 7) % ids.length], b);
    this.empieza(a, b);
  }
  empieza(a, b) {
    const R = this.R, L = this.L; const ad = this.fx.add; this.fx.add = function (k, ...a) { if (k === 2) return ad.call(this, k, ...a); };      // ni chispas ni trozos: sólo las ondas de los golpes
    this.des = 0; this.A = 440; this.cy = 72; this.forma = this.o('arena', () => R.pick([0, 0, 0, 1, 6])); this.vida = this.o('hp', () => 100); this.V = this.o('v', () => 500); this.Z = []; this.P = []; this.M = []; this.T = []; this.F = []; this.ccd = 0; this.hs = 0; this.para = 0; this.quien = null; this.rab = 1; this.fin = 0; this.fila = 0; this.np = 0;
    const m = []; if (this.forma > 1) for (let i = 0; i < this.forma; i++) { const q = (i + .5) * TAU / this.forma; m.push([-Math.cos(q), -Math.sin(q)]); } this.mur = m; this.Ap = this.forma > 1 ? this.A * 1.04 * Math.cos(PI / this.forma) : this.A;
    let ca = LUX[a].col, cb = LUX[b].col; const p = toLab(ca), q = toLab(cb), de = Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]); if (de < .13) { const C = Math.max(.14, Math.hypot(q[1], q[2])), h = Math.atan2(q[2], q[1]) + 2.4; cb = fromLab([clamp(q[0], .62, .8), C * Math.cos(h), C * Math.sin(h)]); }
    L.stops = [ca, cb]; L.shade = Math.min(L.shade, .6); const an = R.r(-.5, .5);
    [[a, ca, -1], [b, cb, 1]].forEach(([id, c, l], i) => { const d = LUX[id], k = (this.O.tam ?? 1) * 1.36, x = l * 215, y = this.cy + R.r(-170, 170), v = R.r(TAU), f = { i, def: d, pw: d.pw * (AJ[d.id] ?? 1) * Math.exp(R.r(-.15, .15)), c, k, r0: BR * k, r: BR * k, x, y, px: x, py: y, vx: Math.cos(v) * this.V, vy: Math.sin(v) * this.V, a: l < 0 ? an : PI + an, w: 0, dir: R.sign(), hp: this.vida, bar: this.vida, v: 1, fu: 1, ira: 0, tv: 0, seek: 200, mcd: .5, tcd: .3, stun: 0, frio: 0, hie: 0, ven: 0, que: 0, red: 0, fl: 0, qa: 0, qt: 0, t0: R.r(9), vivo: true }; f.pa = f.a; d.ini?.(f, this); this.F.push(f); }); this.F[0].f = this.F[1]; this.F[1].f = this.F[0];
  }
  nombres() { return this.F.map(f => f.def.n); }
  frases() { const [a, b] = this.F.map(f => { const n = f.def.en.toLowerCase().replace(/(^| )\w/g, x => x.toUpperCase()); return n; }); return [a + ' vs ' + b + '. Who wins? 👇', 'Pick your fighter 👇', a + ' or ' + b + '? 👀', 'Who wins this fight? 🥊', 'You will not guess the winner 😳']; }

  /* ---- caja ---- */
  sale(x, y, r) { y -= this.cy; const A = this.A; if (!this.forma) { const e = Math.abs(x) + r - A, o = Math.abs(y) + r - A; if (e <= 0 && o <= 0) return null; return e > o ? [-Math.sign(x), 0, e] : [0, -Math.sign(y), o]; } if (this.forma === 1) { const d = Math.hypot(x, y); return d + r > A ? [-x / d, -y / d, d + r - A] : null; } let m = null; for (const [nx, ny] of this.mur) { const e = r + -(x * nx + y * ny) - this.Ap; if (e > 0 && (!m || e > m[2])) m = [nx, ny, e]; } return m; }
  dentro(x, y, r) { for (let i = 0; i < 4; i++) { const w = this.sale(x, y, r); if (!w) break; x += w[0] * w[2]; y += w[1] * w[2]; } return [x, y]; }
  rayo(x, y, a) { const c = Math.cos(a), s = Math.sin(a); let l = 0; for (let h = 160; h > 2; h /= 2) while (!this.sale(x + c * (l + h), y + s * (l + h), 0) && l < 1600) l += h; return l; }

  /* ---- daño ---- */
  hurt(t, d, by, o = {}) {
    if (this.fin || !t.vivo || t.def.fan?.(t)) return false; const x = o.x ?? by.x, y = o.y ?? by.y;
    if (t.def.tapa?.(t, x, y) && !o.pasa) { if (o.q) { t.bq = (t.bq || 0) + 1; if (t.bq % 14 === 0) this.fx.burst(t.x + Math.cos(t.a) * (t.r + 34), t.y + Math.sin(t.a) * (t.r + 34), 5, 420, 6, blanco, .3); return false; } t.def.bloc(t, this); this.choque(t.x + Math.cos(t.a) * (t.r + 34), t.y + Math.sin(t.a) * (t.r + 34)); return false; }
    d *= by.pw * this.rab * (t.def.fra ?? 1); t.hp -= d; t.fl = 1;
    if (o.q) { t.qa += d; if (t.qa >= 3) { this.letra(t, t.qa, 40, o.c); this.fx.burst(t.x, t.y, 3, 330, 6, o.c || t.c, .35); this.S.golpe('tick', .5, t.x); t.qa = 0; } }
    else { this.letra(t, d, 46 + Math.min(44, d * 4)); const dx = t.x - x, dy = t.y - y, l = Math.hypot(dx, dy) || 1, k = o.kb ?? 260; t.vx += dx / l * k; t.vy += dy / l * k; this.fx.burst(t.x - dx / l * t.r, t.y - dy / l * t.r, 8 + Math.min(22, d * 2), 560, 9, t.c, .5); if (d > 3) this.shake(Math.min(13, d)); if (d > 3) this.hs = Math.max(this.hs, Math.min(.09, .012 * d)); this.S.golpe(d > 1.6 ? 'punch' : 'pop', d > 1.6 ? clamp(.4 + d * .06) : .35, t.x, clamp(1.25 - d * .035, .7, 1.25)); }
    if (!t.ira && t.hp > 0 && t.hp < this.vida * .3) { t.ira = 1; t.fu = 1.1; this.T.push({ x: t.x, y: t.y - t.r - 40, t: -.35, s: 'RAGE!', c: hex('#ff4a4a'), z: 78, vx: 0 }); this.fx.wave(t.x, t.y, t.r, 260, 20, hex('#ff4a4a'), .5); this.S.golpe('carga', .7, t.x, 1.2); }
    t.def.sufre?.(t, this, d, by, o.q); if (t.hp <= 0) this.muere(t); return true;
  }
  cura(f, h) { f.hp = Math.min(this.vida, f.hp + h); if (h >= 1) this.T.push({ x: f.x, y: f.y - f.r, t: 0, s: '+' + Math.round(h), c: hex('#7dff9a'), z: 44, vx: this.R.r(-50, 50) }); }
  /* un solo número por golpe: si le dan varias veces seguidas, se suman en el mismo */
  letra(t, d, z, c) { const u = this.T.find(o => o.f === t && o.t < .3 && o.c === (c || blanco)); if (u) { u.v += d; u.s = '-' + Math.max(1, Math.round(u.v)); u.z = Math.min(100, Math.max(u.z, z) + 3); return; } this.T.push({ x: t.x + this.R.r(-26, 26), y: t.y - t.r - 14, t: 0, s: '-' + Math.max(1, Math.round(d)), c: c || blanco, z, vx: this.R.r(-60, 60), f: t, v: d }); if (this.T.length > 26) this.T.shift(); }
  choque(x, y) { this.fx.burst(x, y, 14, 700, 7, hex('#ffe9a8'), .35); this.fx.wave(x, y, 6, 60, 8, blanco, .25); this.S.golpe('clang', .75, x, this.R.r(.9, 1.2)); this.shake(4); }
  muere(t) {
    t.hp = 0; t.vivo = false; this.fin = 1; const g = this.gana = t.f; this.ft = this.t; this.hs = 0; this.para = 0; this.des = .85; this.fx.wave(t.x, t.y, 30, 900, 34, t.c, 1); this.fx.wave(t.x, t.y, 20, 420, 26, blanco, .7); this.fx.wave(t.x, t.y, 10, 260, 18, t.c, .9);
    this.shake(30); this.P.length = 0; this.Z = this.Z.filter(z => z.k === 'web'); this.M = this.M.filter(m => m.o === g); g.stun = g.que = g.ven = g.frio = 0; this.S.golpe('blast', 1, t.x, .8); this.S.acaba(); this.finish(3.1);
  }
  tiro(f, k, a, v, d, o = {}) { if (this.P.length > 200) return; const s = this.sale(f.x + Math.cos(a) * (f.r + 24), f.y + Math.sin(a) * (f.r + 24), 8) ? 0 : f.r + 24 * f.k; const x = f.x + Math.cos(a) * s, y = f.y + Math.sin(a) * s; this.P.push({ o: f, k, x, y, px: x, py: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, a, d, r: 10, bo: 0, life: 3, t: 0, va: 0, kb: 170, hc: 0, o0: f, ...o }); }
  pon(f, k, x, y, o) { if (this.Z.length < 220) this.Z.push({ o: f, k, x, y, px: x, py: y, vx: 0, vy: 0, t: 0, a: 0, ...o }); }
  explota(z, x, y, R, d) { const t = z.o.f, q = Math.hypot(t.x - x, t.y - y) - t.r; this.fx.wave(x, y, 14, R, 20, blanco, .35); this.fx.burst(x, y, 26, R * 5, 12, i => i % 2 ? fuego : hex('#ffd23c'), .5); this.fx.burst(x, y, 10, R * 2, 24, hex('#59545f'), .8); this.shake(12); this.S.golpe('blast', .8, x, this.R.r(.9, 1.2)); if (q < R) this.hurt(t, d * lerp(1, .45, clamp(q / R)), z.o, { x, y, kb: 620 }); for (const m of this.M) if (m.o !== z.o && Math.hypot(m.x - x, m.y - y) < R) m.hp = 0; }
  /* lo que corta un rayo por el camino */
  barre(f, a, l, w) { const x = f.x + Math.cos(a) * l, y = f.y + Math.sin(a) * l; for (const m of this.M) if (m.o !== f && dSeg(m.x, m.y, f.x, f.y, x, y) < m.r + w) m.hp = 0; for (const z of this.Z) if (z.o !== f && z.k === 'tur' && dSeg(z.x, z.y, f.x, f.y, x, y) < z.r + w) z.hp -= .05; }

  /* ---- paso ---- */
  update(dt) {
    const F = this.F, real = DT; this.des = Math.max(0, this.des - real * 2.6); if (this.hs > 0) { this.hs -= real; this.slow = .08; } else this.slow = this.fin && this.t - this.ft < .7 ? .28 : 1;
    for (const p of [...F, ...this.P, ...this.M, ...this.Z]) { p.px = p.x; p.py = p.y; } for (const f of F) f.pa = f.a;
    this.rab = 1 + Math.max(0, this.t - 28) * .09; this.ccd -= dt; if (this.para > 0) this.para -= dt; const helado = o => this.para > 0 && o === this.quien;
    this.fila ^= 1; for (let i = 0; i < 2; i++) { const f = F[i ^ this.fila]; if (f.vivo && !helado(f)) this.mueve(f, dt); }
    if (!this.fin) { this.armas(dt); this.cuerpos(); if (this.t > 92) { const [a, b] = F; this.muere(a.hp < b.hp ? a : b); } }
    if (!this.fin) for (const f of F) { if (f.ven > 0 && !this.fin) this.hurt(f, f.ven * dt / f.f.pw, f.f, { q: 1, pasa: 1, c: veneno }); if (f.que > 0 && !this.fin) { f.que -= dt; this.hurt(f, 3.6 * dt, f.f, { q: 1, pasa: 1, c: fuego }); } }
    this.zonas(dt, helado); this.tiros(dt, helado); this.minis(dt, helado);
    for (let i = this.T.length - 1; i >= 0; i--) if ((this.T[i].t += real) > .85) this.T.splice(i, 1);
    for (const f of F) { f.fl = Math.max(0, f.fl - real * 7); f.bar += (f.hp - f.bar) * Math.min(1, real * 3.2); const s = f.def.stat(f); f.sf = Math.max(0, (f.sf || 0) - real * 2.6); if (s !== f.st0) { if (this.t - (f.sc ?? -9) > .45 && f.st0) f.sf = 1; f.st0 = s; f.sc = this.t; } }      // al mejorar su poder, el marcador lo resalta
    this.heat = 1 - Math.min(...F.map(f => f.hp)) / this.vida;
  }
  mueve(f, dt) {
    const D = f.def, t = f.f, quieto = f.stun > 0; f.t0 += dt; f.mcd -= dt; f.tcd -= dt; f.red -= dt; f.frio = Math.max(0, f.frio - dt * .035); if (quieto) { f.stun -= dt; if (f.stun <= 0) f.hie = 0; const k = Math.exp(-3.5 * dt); f.vx *= k; f.vy *= k; }
    else {
      if (D.bl && !this.fin) f.a += f.w * f.dir * dt; if (!this.fin && this.t > .5) D.up?.(f, this, dt); if (this.fin && !f.vivo) return;
      const dx = t.x - f.x, dy = t.y - f.y, d = Math.hypot(dx, dy) || 1, q = this.fin ? 0 : f.seek * dt; f.vx += dx / d * q; f.vy += dy / d * q;
      const s = Math.hypot(f.vx, f.vy) || 1, meta = this.V * f.v * f.fu * (f.red > 0 ? .42 : 1) * (1 - f.frio * .45) * (D.fij?.(f) ? .35 : 1) * (this.fin ? .55 : 1), k = lerp(s, meta, 1 - Math.exp(-(s > meta ? 3.2 : 5) * dt)) / s; f.vx *= k; f.vy *= k;
    }
    f.x += f.vx * dt; f.y += f.vy * dt; const w = this.sale(f.x, f.y, f.r); if (w) { f.x += w[0] * w[2]; f.y += w[1] * w[2]; const v = f.vx * w[0] + f.vy * w[1]; if (v < 0) { f.vx -= 2 * v * w[0]; f.vy -= 2 * v * w[1]; const a = this.R.r(-.16, .16), c = Math.cos(a), s = Math.sin(a), x = f.vx; f.vx = x * c - f.vy * s; f.vy = x * s + f.vy * c; if (!quieto && !this.fin) D.pared?.(f, this); if (v < -120) { this.S.hit(.25 + .5 * (.5 - (f.y - this.cy) / this.A / 2), .28, f.x / 480); this.fx.burst(f.x - w[0] * f.r, f.y - w[1] * f.r, 4, 260, 6, f.c, .35); } } }
  }
  tramos(f) { return f.def.bl && f.vivo && f.stun <= 0 ? f.def.bl(f).map(([a, d0, d1, w]) => { const c = Math.cos(a), s = Math.sin(a); return [f.x + c * d0, f.y + s * d0, f.x + c * d1, f.y + s * d1, w]; }) : []; }
  armas(dt) {
    const [A, B] = this.F, a = this.tramos(A), b = this.tramos(B); if (this.para > 0) (this.quien === A ? a : b).length = 0; this.bA = a; this.bB = b;
    if (this.ccd <= 0) o: for (const p of a) for (const q of b) if (dSegs(p, q) < (p[4] + q[4]) / 2) { this.ccd = .22; this.choque((p[2] + q[2]) / 2, (p[3] + q[3]) / 2); A.dir *= -1; B.dir *= -1; A.mcd = Math.max(A.mcd, .1); B.mcd = Math.max(B.mcd, .1); const dx = B.x - A.x, dy = B.y - A.y, d = Math.hypot(dx, dy) || 1; A.vx -= dx / d * 260; A.vy -= dy / d * 260; B.vx += dx / d * 260; B.vy += dy / d * 260; break o; }
    for (const [f, l] of [[A, a], [B, b]]) for (const p of l) {
      const t = f.f; if (f.mcd <= 0 && dSeg(t.x, t.y, p[0], p[1], p[2], p[3]) < t.r + p[4] / 2) { f.mcd = f.def.mcd?.(f) ?? .36; f.dir *= -1; if (this.hurt(t, f.dmg * (f.def.golpe?.(f) ?? 1), f, { kb: f.def.kb ?? 420, x: (p[0] + p[2]) / 2, y: (p[1] + p[3]) / 2 })) f.def.did?.(f, this, t); if (this.fin) return; }
      for (const m of this.M) if (m.o !== f && dSeg(m.x, m.y, p[0], p[1], p[2], p[3]) < m.r + p[4] / 2) m.hp = 0;
      for (const z of this.Z) if (z.o !== f && z.k === 'tur' && !(z.gc > this.t) && dSeg(z.x, z.y, p[0], p[1], p[2], p[3]) < z.r + p[4] / 2) { z.hp--; z.gc = this.t + .3; this.choque(z.x, z.y); }
    }
  }
  cuerpos() {
    const [a, b] = this.F, dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1, R = a.r + b.r; if (d >= R || a.def.fan?.(a) || b.def.fan?.(b)) return; const u = dx / d, v = dy / d, ma = a.r * a.r, mb = b.r * b.r, s = ma + mb, e = R - d; a.x -= u * e * mb / s; a.y -= v * e * mb / s; b.x += u * e * ma / s; b.y += v * e * ma / s;
    const q = (b.vx - a.vx) * u + (b.vy - a.vy) * v, J = Math.max(-2 * q, 0) + (q < 0 ? 120 : 0); a.vx -= u * J * mb / s; a.vy -= v * J * mb / s; b.vx += u * J * ma / s; b.vy += v * J * ma / s; if (q < -90) { this.S.golpe('thud', .45, a.x); this.fx.wave(a.x + u * a.r, a.y + v * a.r, 6, 54, 7, blanco, .25); }
    for (const f of this.fila ? [a, b] : [b, a]) if (f.def.toca && f.tcd <= 0 && f.stun <= 0 && !(this.para > 0 && this.quien === f) && !this.fin) { f.tcd = .42; f.def.toca(f, this, f.f); }
  }
  tiros(dt, helado) {
    const P = this.P; for (let i = P.length - 1; i >= 0; i--) {
      const p = P[i], t = p.o.f; if (helado(p.o)) continue; p.t += dt; p.hc -= dt; p.a = p.va ? p.a + p.va * dt : Math.atan2(p.vy, p.vx); let fuera = p.t > p.life;
      if (p.hom) { const v = Math.hypot(p.vx, p.vy) + 240 * dt, a = Math.atan2(p.vy, p.vx) + clamp(angDiff(Math.atan2(t.y - p.y, t.x - p.x), Math.atan2(p.vy, p.vx)), -p.hom * dt, p.hom * dt); p.vx = Math.cos(a) * v; p.vy = Math.sin(a) * v; }
      if (p.k === 'boom') { const o = p.o, dx = o.x - p.x, dy = o.y - p.y, d = Math.hypot(dx, dy) || 1; if (p.t > .42) { const v = Math.min(1500, 500 + (p.t - .42) * 1900); p.vx = lerp(p.vx, dx / d * v, Math.min(1, dt * 9)); p.vy = lerp(p.vy, dy / d * v, Math.min(1, dt * 9)); if (d < o.r + p.r) { fuera = true; } } }
      p.x += p.vx * dt; p.y += p.vy * dt; const w = this.sale(p.x, p.y, p.r * .7);
      if (w && !fuera) { if (p.k === 'boom') { p.x += w[0] * w[2]; p.y += w[1] * w[2]; if (p.t < .42) p.t = .42; } else if (p.bo > 0) { p.bo--; p.x += w[0] * w[2]; p.y += w[1] * w[2]; const v = p.vx * w[0] + p.vy * w[1]; if (v < 0) { p.vx -= 2 * v * w[0]; p.vy -= 2 * v * w[1]; } this.S.golpe('tick', .4, p.x, 1.2); } else { fuera = true; if (!p.boom) this.fx.burst(p.x, p.y, 3, 220, 5, p.o.c, .3); } }
      if (!fuera && !p.per) for (const s of t === this.F[0] ? this.bA || [] : this.bB || []) if (!this.fin && dSeg(p.x, p.y, s[0], s[1], s[2], s[3]) < p.r + s[4] / 2) { fuera = true; p.boom = 0; this.fx.burst(p.x, p.y, 7, 480, 6, hex('#ffe9a8'), .3); this.S.golpe('clang', .4, p.x, 1.6); break; }
      if (!fuera && p.hc <= 0 && t.vivo && !t.def.fan?.(t) && Math.hypot(p.x - t.x, p.y - t.y) < t.r + p.r) {
        if (p.boom) fuera = true; else if (this.hurt(t, p.d, p.o, { x: p.x - p.vx * .02, y: p.y - p.vy * .02, kb: p.kb })) { p.o.def.dio?.(p.o, this, t); if (this.fin) return; if (p.per) p.hc = .4; else fuera = true; }
        else if (p.per) p.hc = .4; else if (t.def.tapa) { p.o = t; p.vx *= -1; p.vy *= -1; p.t = 0; p.bo = Math.min(p.bo, 1); p.per = 0; continue; } else fuera = true;
      }
      if (!fuera) for (const m of this.M) if (m.o !== p.o && Math.hypot(p.x - m.x, p.y - m.y) < m.r + p.r) { m.hp--; if (!p.per) fuera = true; break; }
      if (!fuera) for (const z of this.Z) if (z.k === 'tur' && z.o !== p.o && Math.hypot(p.x - z.x, p.y - z.y) < z.r + p.r) { z.hp--; if (!p.per) fuera = true; break; }
      if (fuera) { if (p.k === 'boom') p.o.fu = 0; P.splice(P.indexOf(p), 1); if (p.boom && !this.fin) { this.explota(p, p.x, p.y, p.boom, p.d); if (this.fin) return; } }
    }
  }
  zonas(dt, helado) {
    const Z = this.Z; for (let i = Z.length - 1; i >= 0; i--) {
      const z = Z[i], t = z.o.f; if (!z || helado(z.o)) continue; z.t += dt; const q = Math.hypot(t.x - z.x, t.y - z.y), pisa = !this.fin && t.vivo && !t.def.fan?.(t);
      if (z.k === 'bomb') { const k = Math.exp(-2.2 * dt); z.vx *= k; z.vy *= k; z.x += z.vx * dt; z.y += z.vy * dt; const w = this.sale(z.x, z.y, z.r); if (w) { z.x += w[0] * w[2]; z.y += w[1] * w[2]; const v = z.vx * w[0] + z.vy * w[1]; if (v < 0) { z.vx -= 1.8 * v * w[0]; z.vy -= 1.8 * v * w[1]; } } if (z.t >= z.life || (z.t > .2 && pisa && q < t.r + z.r)) { Z.splice(i, 1); if (!this.fin) this.explota(z, z.x, z.y, z.R, 7); if (this.fin) return; continue; } }
      else if (z.k === 'web') { if (pisa && q < z.r + t.r * .4) { t.red = .1; this.hurt(t, .9 * dt, z.o, { q: 1, pasa: 1 }); if (this.fin) return; } }
      else if (z.k === 'hole') { if (pisa && q < z.R + t.r) { const f = 2700 * (1 - .5 * q / (z.R + t.r)) * dt; t.vx += (z.x - t.x) / (q || 1) * f; t.vy += (z.y - t.y) / (q || 1) * f; if (q < z.r + t.r + 20) { this.hurt(t, 7.5 * dt, z.o, { q: 1, pasa: 1, c: hex('#c9a5ff') }); if (this.fin) return; } } for (const m of this.M) if (m.o !== z.o && Math.hypot(m.x - z.x, m.y - z.y) < 60) m.hp = 0; }
      else if (z.k === 'tur') { const a = Math.atan2(t.y - z.y, t.x - z.x); z.a += clamp(angDiff(a, z.a), -4 * dt, 4 * dt); if ((z.cd -= dt) <= 0 && !this.fin) { z.cd = 1.25; const c = Math.cos(z.a), s = Math.sin(z.a), x = z.x + c * 38, y = z.y + s * 38; this.P.push({ o: z.o, k: 'pel', x, y, px: x, py: y, vx: c * 950, vy: s * 950, a: z.a, d: 1.5, r: 10, bo: 0, life: 2, t: 0, va: 0, kb: 70, hc: 0 }); z.g = 1; this.S.golpe('tick', .5, z.x, .7); } z.g = Math.max(0, (z.g || 0) - dt * 6); if (pisa && q < t.r + z.r && !(z.gc > this.t)) { z.hp--; z.gc = this.t + .4; } if (z.hp <= 0) { z.life = 0; this.fx.burst(z.x, z.y, 16, 520, 10, acero2, .5); this.S.golpe('blast', .4, z.x, 1.6); } }
      if (z.t >= z.life) Z.splice(i, 1);
    }
  }
  minis(dt, helado) {
    const M = this.M; for (let i = M.length - 1; i >= 0; i--) {
      const m = M[i], t = m.o.f; if (helado(m.o)) continue; m.t += dt; m.cd -= dt; const dx = t.x - m.x, dy = t.y - m.y, d = Math.hypot(dx, dy) || 1, q = this.fin ? 0 : 640 * dt; m.vx += dx / d * q; m.vy += dy / d * q; const s = Math.hypot(m.vx, m.vy) || 1, k = lerp(s, 520, 1 - Math.exp(-4 * dt)) / s; m.vx *= k; m.vy *= k; m.x += m.vx * dt; m.y += m.vy * dt; const w = this.sale(m.x, m.y, m.r); if (w) { m.x += w[0] * w[2]; m.y += w[1] * w[2]; const v = m.vx * w[0] + m.vy * w[1]; if (v < 0) { m.vx -= 2 * v * w[0]; m.vy -= 2 * v * w[1]; } }
      for (let j = 0; j < i; j++) { const o = M[j], ex = o.x - m.x, ey = o.y - m.y, e = Math.hypot(ex, ey) || 1; if (e < m.r + o.r) { const h = (m.r + o.r - e) / 2; m.x -= ex / e * h; m.y -= ey / e * h; o.x += ex / e * h; o.y += ey / e * h; } }
      if (d < t.r + m.r && t.vivo && !t.def.fan?.(t) && !this.fin) { m.vx = -dx / d * 620; m.vy = -dy / d * 620; if (m.cd <= 0) { m.cd = .5; m.hp--; this.hurt(t, 1.7, m.o, { x: m.x, y: m.y, kb: 60 }); if (this.fin) return; } }
      if (m.hp <= 0) { this.fx.burst(m.x, m.y, 9, 420, 8, m.o.c, .4); this.S.golpe('pop', .5, m.x, .8); M.splice(i, 1); }
    }
  }

  /* ---- dibujo ---- */
  render(g) {
    const L = this.L, a = g.a, A = this.A, cy = this.cy, bo = mixL(mix(L.ink, L.bg0, .45), hex('#ff3040'), clamp((this.rab - 1) / 1.2) * .7); this.cam(g, 0, 0, 1);
    const sue = mixL(L.bg1, L.bg0, .2), n = this.forma; if (!n) { g.box(0, cy, A * 2 + 30, A * 2 + 30, 0, 26, bo); g.box(0, cy, A * 2 + 4, A * 2 + 4, 0, 10, sue); } else if (n === 1) { g.disc(0, cy, A + 15, bo); g.disc(0, cy, A + 2, sue); } else { const R = A * 1.04, X = r => Array.from({ length: n }, (_, i) => Math.cos(i * TAU / n) * r), Y = r => Array.from({ length: n }, (_, i) => cy + Math.sin(i * TAU / n) * r); g.poly(X(R + 17), Y(R + 17), n, bo); g.poly(X(R + 2), Y(R + 2), n, sue); }
    if (!n) for (let i = -4; i <= 4; i++) { g.seg(i * 88, cy - A, i * 88, cy + A, 2, L.ink, .05); g.seg(-A, cy + i * 88, A, cy + i * 88, 2, L.ink, .05); }
    if (this.des > 0) { const c = this.fin ? this.gana.c : blanco; if (!n) g.box(0, cy, A * 2, A * 2, 0, 10, c, this.des * .6); else g.disc(0, cy, this.Ap, c, this.des * .6); }
    if (this.para > 0) { const c = hex('#f2d06b'); if (!n) g.box(0, cy, A * 2, A * 2, 0, 10, c, .13); else g.disc(0, cy, A, c, .13); }
    for (const z of this.Z) this.zona(g, z, lerp(z.px, z.x, a), lerp(z.py, z.y, a));
    for (const m of this.M) { const x = lerp(m.px, m.x, a), y = lerp(m.py, m.y, a); g.disc(x, y, m.r + 5, negro); g.ball(x, y, m.r, m.o.c); if (m.hp > 1) g.disc(x, y, m.r * .3, blanco, .8); }
    for (const f of this.F) if (f.vivo) { f.X = lerp(f.px, f.x, a); f.Y = lerp(f.py, f.y, a); this.bola(g, f, f.pa + (f.a - f.pa) * a); }
    for (const p of this.P) this.bala(g, p, lerp(p.px, p.x, a), lerp(p.py, p.y, a)); this.fx.draw(g);
    for (const o of this.T) { const q = Math.max(0, o.t) / .85, z = o.z * backOut(clamp((o.t + (o.s === 'RAGE!' ? .35 : 0)) / .16)); g.txt(o.s, clamp(o.x + o.vx * o.t, -A + o.s.length * 16, A - o.s.length * 16), Math.max(o.y - 120 * easeOut(q), cy - A + 34), z, o.c, 1 - smooth(.6, 1, q)); }
    this.marcador(g); if (this.t < 1.15) { const q = this.t; g.txt(q < .55 ? 'READY?' : 'FIGHT!', 0, cy - A * .52, (q < .55 ? 96 : 130) * backOut((q < .55 ? q : q - .55) / .2), blanco, 1 - smooth(.95, 1.15, q)); }
    if (this.fin && this.t - this.ft < .75) { const q = this.t - this.ft; g.txt('K.O.', 0, cy, 230 * (1 + .5 * (1 - easeOut(q / .18))), blanco, clamp(q / .06) * (1 - smooth(.6, .75, q))); }
    if (this.fin && this.t - this.ft > .8) { const q = this.t - this.ft - .8, w = this.gana, en = w.def.en, z = Math.min(118, 860 / g.ancho(en, 1)); g.cam(0, 0, 1, 0); const y = w.Y < cy ? cy + 210 : cy - 230; g.txt(en, 0, y, z * backOut(q / .28) * (1 + .025 * Math.sin(q * 9)), w.c); g.txt('WINS!', 0, y + z * 1.02 + 6, 96 * backOut((q - .12) / .28), blanco, clamp((q - .12) * 20)); }
  }
  bola(g, f, a) {
    const D = f.def, al = D.fan?.(f) ? .2 : 1; if (al < 1) { g.disc(f.X, f.Y, f.r, f.c, al); D.art(g, f, a, al * .6); return; } if (f.vivo) g.glow(f.X, f.Y, f.r * 2.1, f.c, .22); D.art(g, f, a, 1); g.disc(f.X, f.Y, f.r + 6 * f.k, negro); const c = f.hie ? mixL(f.c, hielo, .7) : f.ven > 0 ? mixL(f.c, veneno, Math.min(.4, f.ven * .09)) : f.c; g.ball(f.X, f.Y, f.r, mixL(c, blanco, f.fl * .75)); D.cara?.(g, f);
    if (f.ira && !this.fin) { const u = .5 + .5 * Math.sin(this.t * 14); g.ring(f.X, f.Y, f.r + 17 + 5 * u, 6, hex('#ff4a4a'), .5 + .4 * u); }
    if (f.que > 0) g.ring(f.X, f.Y, f.r - 4, 8, fuego, .8); if (f.red > 0) g.ring(f.X, f.Y, f.r - 3, 6, blanco, .5); if (!f.foto) { const s = String(Math.max(f.vivo ? 1 : 0, Math.ceil(f.hp))); g.txt(s, f.X, f.Y, Math.min(62, f.r / BR * (s.length > 2 ? 47 : 60)), blanco); }
    if (f.hie) { g.gon(f.X, f.Y, f.r * 1.32, 6, 12, this.t * .1, hielo, .42); g.ring(f.X, f.Y, f.r + 12, 5, blanco, .8); } else if (f.stun > .1) for (let i = 0; i < 3; i++) { const b = this.t * 7 + i * TAU / 3; estrella(g, f.X + Math.cos(b) * f.r * .85, f.Y - f.r - 14 + Math.sin(b) * 13, 12, b, hex('#ffe14d')); }
    if (this.para > 0 && this.quien === f) g.ring(f.X, f.Y, f.r + 13, 7, hex('#f2d06b'), .9);
  }
  bala(g, p, x, y) {
    const q = { X: x, Y: y }; if (p.k === 'llama') { const r = p.r * (1 + .08 * Math.sin(p.t * 40)); g.disc(x, y, r + 6, negro); g.gon(x, y, r * 1.25, 7, 3, p.t * 9, fuego); g.disc(x, y, r * .72, hex('#ffc23c')); g.disc(x, y, r * .36, blanco); } else if (p.k === 'arrow') { palo(g, q, p.a, -34, 22, 11, negro); palo(g, q, p.a, -34, 20, 6, blanco); pol(g, q, p.a, [[14, -13], [38, 0], [14, 13]], p.o.c); palo(g, q, p.a, -38, -26, 5, p.o.c, 1, -9, 0); palo(g, q, p.a, -38, -26, 5, p.o.c, 1, 9, 0); }
    else if (p.k === 'star') estrella(g, x, y, p.r * 1.25, p.a, mixL(acero, p.o.c, .25)); else if (p.k === 'boom') bumeran(g, x, y, p.r, p.a, p.o.c);
    else if (p.k === 'rocket') { pol(g, q, p.a, [[-22, -7], [-44 - 9 * Math.sin(p.t * 60), 0], [-22, 7]], hex('#ffc23c')); palo(g, q, p.a, -16, 14, 24, negro); palo(g, q, p.a, -16, 13, 16, blanco); pol(g, q, p.a, [[12, -9], [31, 0], [12, 9]], p.o.c); }
    else if (p.k === 'ice') { pol(g, q, p.a, [[-20, 0], [0, -13], [34, 0], [0, 13]], negro, .6); pol(g, q, p.a, [[-15, 0], [0, -9], [28, 0], [0, 9]], hielo); }
    else { g.disc(x, y, p.r + 4, negro); g.disc(x, y, p.r, mixL(p.o.c, blanco, .6)); }
  }
  zona(g, z, x, y) {
    const q = z.t / z.life, L = this.L; if (z.k === 'bomb') bomba(g, x, y, z.r * (1 + .12 * Math.sin(z.t * z.t * 40)), q * 1.2 + .01, 0);
    else if (z.k === 'web') { const o = Math.min(1, z.t * 5) * (1 - smooth(.9, 1, q)) * .6, r = z.r * backOut(z.t / .25); for (let i = 0; i < 8; i++) { const b = z.a + i * TAU / 8; g.seg(x, y, x + Math.cos(b) * r, y + Math.sin(b) * r, 3, blanco, o); } for (const k of [.4, .68, .95]) { g.rb(); for (let i = 0; i < 8; i++) { const b = z.a + i * TAU / 8; g.rp(x + Math.cos(b) * r * k, y + Math.sin(b) * r * k, 3, blanco, o); } g.re(true); } }
    else if (z.k === 'hole') { const e = Math.min(easeOut(z.t / .3), 1 - smooth(.88, 1, q)); g.disc(x, y, z.R * e, hex('#5b2bd0'), .16); for (let i = 0; i < 3; i++) { g.rb(); for (let j = 0; j <= 16; j++) { const u = j / 16, b = z.t * 5 + i * TAU / 3 + u * 2.6, r = lerp(z.r, z.R, u) * e; g.rp(x + Math.cos(b) * r, y + Math.sin(b) * r, lerp(11, 1, u), hex('#b48cff'), 1 - u); } g.re(); } g.disc(x, y, (z.r + 9) * e, hex('#c9a5ff')); g.disc(x, y, z.r * e, [0, 0, 0]); }
    else if (z.k === 'tur') { const f = { X: x, Y: y }, e = backOut(z.t / .25); g.disc(x, y, (z.r + 5) * e, negro); g.disc(x, y, z.r * e, acero2); palo(g, f, z.a, 0, (40 - z.g * 9) * e, 18, negro); palo(g, f, z.a, 0, (38 - z.g * 9) * e, 10, acero); g.disc(x, y, z.r * .5 * e, z.o.c); }
  }
  marcador(g) {
    g.cam(0, 0, 1, 0); const y = -474, w = 432, ink = blanco; this.F.forEach((f, i) => { const s = i ? 1 : -1, x = s * (24 + w / 2), v = clamp(f.hp / this.vida), b = clamp(f.bar / this.vida), z = Math.min(46, 420 / g.ancho(f.def.en, 1)); g.txt(f.def.en, s * (24 + w), y - 44, z, f.c, 1, i ? 1 : -1); g.box(x, y, w + 12, 44, 0, 14, negro); g.box(x, y, w, 32, 0, 9, mixL(negro, blanco, .12)); const q = (k, c) => { if (k > .004) g.box(s * (24 + w * k / 2), y, w * k, 32, 0, 9, c); }; q(b, ink); q(v, mixL(f.c, ink, f.fl * .6)); const e = f.def.stat(f), m = f.sf || 0; g.txt(e, s * (24 + w), y + 50, Math.min(36, 420 / g.ancho(e, 1)) * (1 + .16 * m), mixL(ink, f.c, m), 1, i ? 1 : -1); });
  }
}
SCENES.lucha = Lucha;

/* fuera de MODES a propósito: tiene su propio apartado y no sale en las sorpresas de los demás modos */
MODE.lucha = { id: 'lucha', lucha: 1, gym: 1, T: 32, n: 'Lucha', d: 'Dos bolas, dos poderes y una sola ganadora.', o: [{ k: 'tam', n: 'Tamaño de las bolas', r: [.6, 1.4, .05] }, { k: 'arena', n: 'Forma de la caja', c: [['Cuadrada', 0], ['Redonda', 1], ['Hexágono', 6]] }, { k: 'hp', n: 'Vida de cada bola', r: [40, 250, 10] }, { k: 'v', n: 'Rapidez de las bolas', r: [300, 1000, 20] }] };
TEXTS.lucha = ['Who wins? 👇']; MARCO.lucha = [1, 75];

/* retratos para elegir luchadora: se dibujan una vez con el mismo dibujo que en el combate */
function retratos(px = 220) {
  const c = document.createElement('canvas'), g = new Gfx(c); g.size(px, px, true); const out = {}; for (const l of LU) { const s = new Lucha({ rng: new RNG(7), look: makeLook(new RNG(3), 'd', 6), snd: new Pelea(new RNG(1), () => { }), opt: { a: l.id, b: l.id === 'sword' ? 'bow' : 'sword', arena: 0 }, parts: 0 }), f = s.F[0]; f.foto = 1; f.vivo = false; f.a = -.62; f.X = f.Y = 0; f.vx = -1; f.vy = .8; f.t0 = 1.1; if (l.id === 'saws') f.a = -.4; g.reset(); g.begin(s.L, 1); g.cam(26 * (l.bl || l.dio ? 1 : .3), -20 * (l.bl || l.dio ? 1 : .3), 2.85); s.bola(g, f, f.a); g.flush(); g.end(); const o = document.createElement('canvas'); o.width = o.height = px; o.getContext('2d').drawImage(c, 0, 0); out[l.id] = o.toDataURL('image/webp', .9); }
  const x = g.gl.getExtension('WEBGL_lose_context'); if (x) x.loseContext(); return out;
}
