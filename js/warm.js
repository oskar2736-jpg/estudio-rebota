/* warm.js: calcula los sonidos en segundo plano para que la animación no dé tirones. */
'use strict';
importScripts('core.js', 'sound.js?v=17', 'beats.js?v=12');
onmessage = ({ data: order }) => {
  for (const r of [48000, 44100]) { const [a, b] = Player.irData(r); postMessage(['ir', a, b, r], [a.buffer, b.buffer]); } const send = (k, d) => postMessage([k, d], [d.buffer]);
  const notes = ins => BASES.forEach((m, i) => send('n' + ins + '_' + i, synth(INSTR[ins], m))); 
  const manda = (k, d) => Array.isArray(d) ? postMessage([k, ...d], d.map(x => x.buffer)) : send(k, d); for (const n in PER) manda('d' + n, PER[n]()); for (const n in TON) for (const m of BM) if (m >= TONB[n][0] && m <= TONB[n][1]) manda('t' + n + m, TON[n](m)); notes(order[0]); for (const n in FXS) if (!REP[n]) for (let i = 0; i < (FXN[n] || 1); i++) manda('f' + n + i, FXS[n](i)); order.slice(1).forEach(notes); postMessage(['fin']);
};
