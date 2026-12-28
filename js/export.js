/* export.js: convierte una animación en vídeo MP4 vertical con su sonido.
   Se dibuja fotograma a fotograma (no graba la pantalla), así sale siempre fluido. */
'use strict';

const pausa = () => new Promise(r => { const c = new MessageChannel(); c.port1.onmessage = r; c.port2.postMessage(0); });

/* Safari y todos los navegadores del iPhone: su codificador va mejor con el perfil sencillo de H.264 */
const WK = /\b(iPad|iPhone|iPod)\b/.test(navigator.userAgent) || /apple/i.test(navigator.vendor || '');
const espera = ms => new Promise(r => setTimeout(r, ms));
/* da el primer formato que funciona de verdad: que el navegador diga que lo admite no basta. malos: los que ya han fallado */
async function codecVideo(w, h, fps, malos = []) {
  if (typeof VideoEncoder === 'undefined' || typeof VideoFrame === 'undefined') return null;
  const big = w * h > 1100 * 2000, movil = WK && navigator.maxTouchPoints > 1 || /Android/i.test(navigator.userAgent),
    bitrate = Math.round(w * h * fps * (movil ? .115 : .068)), nivel = big ? '33' : '2a';
  const list = [...(WK ? [['avc1.4240' + nivel, 'avc'], ['avc1.42e0' + nivel, 'avc']] : []), [big ? 'avc1.640033' : 'avc1.64002a', 'avc'], [big ? 'avc1.640034' : 'avc1.640033', 'avc'], ['avc1.4d002a', 'avc'], ['avc1.42002a', 'avc'], ['avc1.42e02a', 'avc'], ['hvc1.1.6.L123.B0', 'hevc'], ['vp09.00.41.08', 'vp9'], ['av01.0.09M.08', 'av1']];
  for (const [codec, mux] of list) for (const hardwareAcceleration of ['prefer-hardware', 'no-preference']) {
    if (malos.includes(codec)) continue;
    const cfg = { codec, width: w, height: h, bitrate, framerate: fps, hardwareAcceleration, latencyMode: 'quality', ...(mux === 'avc' ? { avc: { format: 'avc' } } : mux === 'hevc' ? { hevc: { format: 'hevc' } } : {}) };
    try { const s = await VideoEncoder.isConfigSupported(cfg); if (!s.supported) continue; } catch (e) { continue; }
    const p = await prueba(cfg, mux); if (p) return { cfg, mux, full: p.full };
  }
  return null;
}
/* AAC hecho aquí mismo (js/aac/worker.js), igual en todos los móviles: muchos navegadores sólo codifican Opus, que
   Instagram y TikTok dejan mudo dentro de un MP4 */
async function abreAac() {
  let w = null; try {
    w = new Worker('js/aac/worker.js'); let id = 0; const espera = new Map(), falla = e => { for (const p of espera.values()) p.no(e); espera.clear(); };
    w.onmessage = ({ data: d }) => { const p = espera.get(d.id); espera.delete(d.id); if (p) d.success ? p.si(d.data) : p.no(d.error); }; w.onerror = e => falla(new Error('aac: ' + e.message));
    const pide = (type, data, tr = []) => new Promise((si, no) => { espera.set(++id, { si, no }); w.postMessage({ id, command: { type, data } }, tr); }), cfg = { codec: 'mp4a.40.2', sampleRate: 48000, numberOfChannels: 2, bitrate: 192000 };
    const { ctx, frameSize: N, extradata } = await Promise.race([pide('init', cfg), new Promise((_, no) => setTimeout(no, 20000, new Error('aac: tarda demasiado')))]);
    return { cfg, mux: 'aac', cierra: () => { falla(new Error('cancelado')); w.terminate(); }, async codifica(L, R, n, mux, parar) {
      const meta = { decoderConfig: { codec: cfg.codec, sampleRate: 48000, numberOfChannels: 2, description: new Uint8Array(extradata) } };
      // el primer paquete es el arranque del codificador (tiempo negativo): se quita y el sonido queda clavado a la imagen
      const mete = r => { for (const p of r.packets) if (p.pts >= 0 && p.pts < n) mux.addAudioChunkRaw(new Uint8Array(p.encodedData), 'key', p.pts / 48000 * 1e6, N / 48000 * 1e6, meta); };
      for (let i = 0; i < n; i += N) { const d = new Float32Array(N * 2), m = Math.min(N, n - i); for (let k = 0; k < m; k++) { d[k * 2] = L[i + k]; d[k * 2 + 1] = R[i + k]; } mete(await pide('encode', { ctx, audioData: d.buffer, timestamp: i }, [d.buffer])); if ((i / N & 63) === 0) parar(); }
      mete(await pide('flush', { ctx }));
    } };
  } catch (e) { console.warn('aac', e); if (w) w.terminate(); return null; }
}
async function codecAudio() {
  const propio = await abreAac(); if (propio) return propio;
  if (typeof AudioEncoder === 'undefined') return null;
  for (const [codec, mux] of [['mp4a.40.2', 'aac'], ['opus', 'opus']]) { const cfg = { codec, sampleRate: 48000, numberOfChannels: 2, bitrate: 192000 }; try { const s = await AudioEncoder.isConfigSupported(cfg); if (s.supported) return { cfg, mux }; } catch (e) { } }
  return null;
}

/* codifica unos fotogramas de prueba; null si no sale nada útil. full: algunos navegadores codifican el lienzo en rango
   completo, que ciertas apps muestran con los colores cambiados; si pasa, la conversión a rango de vídeo la hace Gfx.yuv() */
async function prueba(cfg, mux) {
  let full = false, n = 0, desc = false, mal = false; const c = document.createElement('canvas'); c.width = cfg.width; c.height = cfg.height; const x = c.getContext('2d'); let e = null;
  try {
    e = new VideoEncoder({ output: (_, m) => { n++; const d = m && m.decoderConfig; if (d) { if (d.description) desc = true; if (d.colorSpace && d.colorSpace.fullRange) full = true; } }, error: () => mal = true }); e.configure(cfg);
    for (let i = 0; i < 3; i++) { x.fillStyle = i & 1 ? '#fff' : '#000'; x.fillRect(0, 0, 9, 9); const f = new VideoFrame(c, { timestamp: Math.round(i * 1e6 / cfg.framerate), duration: Math.round(1e6 / cfg.framerate) }); e.encode(f, { keyFrame: !i }); f.close(); }
    await Promise.race([e.flush(), espera(6000)]); for (let i = 0; i < 40 && !n && !mal; i++) await espera(25);
  } catch (q) { mal = true; } finally { try { e.close(); } catch (q) { } c.width = c.height = 0; }
  return !mal && n && (desc || (mux !== 'avc' && mux !== 'hevc')) ? { full } : null;
}

/* sonido de todo el vídeo, calculado de una vez y apagado con suavidad al final. tr: tramos {ev, t0, dur, speed} */
async function pistaSonido(tr, total, snd) {
  if (tr.some(x => x.ev.some(e => ASMR[e.n]))) await Player.graba();
  const ctx = new OfflineAudioContext(2, Math.ceil(total * 48000), 48000);
  for (const { ev, t0, dur, speed } of tr) { const p = new Player(ctx, null, snd); p.out.gain.value = Player.K * snd.vol; for (const e of ev) { const t = t0 + e.t / speed + .012; if (t < total - .01) p.ev(e, t); } p.pg.gain.setTargetAtTime(0, t0 + Math.max(0, dur - .5), .12); }
  const b = await ctx.startRendering(), n = b.length, m = Math.min(n, 12000); for (let c = 0; c < 2; c++) { const d = b.getChannelData(c); for (let i = 0; i < m; i++) d[n - 1 - i] *= i / m;
    // un soplo inaudible al principio: con silencio absoluto el sonido empieza casi sin datos, y hay webs que dan el vídeo por mudo
    let y = 0; for (let i = 0, q = Math.min(n, 96000); i < q; i++) { y += (Math.random() * 2 - 1 - y) * .35; d[i] += y * .0032 * (1 - i / q); } } return b;
}

/* pedir(i, t) da la tirada número i sabiendo que ya van t segundos (o null si el vídeo está completo): recibe un
   sumidero de sonidos y devuelve { speed, look, sc, step() }. on(p) informa del avance de 0 a 1 */
async function exportarVideo(o) {
  const malos = []; let ult = null;
  // si un intento falla se repite con otro formato y, desde el segundo, más pequeño
  for (let q = 0; q < 3; q++) {
    if (q) { while (document.hidden && !(o.stop && o.stop())) await espera(300); if (o.stop && o.stop()) throw new Error('cancelado'); }
    const w = q ? Math.min(o.w, 720) : o.w, h = w * 16 / 9, fps = q > 1 ? Math.min(o.fps, 30) : o.fps, V = await codecVideo(w, h, fps, malos); if (!V) break;
    const A = o.sound ? await codecAudio() : null; if (o.sound && !A) break;
    try { return await montarVideo({ ...o, w, h, fps }, V, A); } catch (e) { if (String(e && e.message) === 'cancelado') throw e; console.warn('intento', q + 1, V.cfg.codec, e); ult = e; if (!/^(webgl|sonido)/.test(e.message)) malos.push(V.cfg.codec); } finally { if (A && A.cierra) A.cierra(); }
  }
  throw ult || new Error('sin-codec');
}
async function montarVideo({ pedir, w, h, fps, sound, on, stop }, V, A) {
  const parar = () => { if (stop && stop()) throw new Error('cancelado'); }, tramos = [];
  // primera pasada sin dibujar: da los golpes y la duración exacta, y el sonido se calcula mientras se dibuja
  let total = 0, clock = performance.now(); for (let i = 0, make; (make = pedir(i, total)); i++) {
    const ev = [], r = make(e => ev.push(e)); if (r.sc.prep) await r.sc.prep; while (!r.sc.done && r.n < 120 * 130) { r.step(); if ((r.n & 31) === 0 && performance.now() - clock > 20) { await pausa(); parar(); clock = performance.now(); } }
    const nf = Math.ceil(r.n * DT / r.speed * fps); tramos.push({ make, ev, t0: total, nf, dur: nf / fps, speed: r.speed }); total += nf / fps;
  }
  // Chrome en Android no comparte archivos de más de 50 MB: en los vídeos largos se baja la calidad lo justo para caber
  if (/Android/i.test(navigator.userAgent)) V.cfg.bitrate = Math.min(V.cfg.bitrate, Math.round(42e6 * 8 / total - 2e5));
  const pista = A ? pistaSonido(tramos, total, sound) : null; if (pista) pista.catch(() => { });
  const cv = document.createElement('canvas'), g = new Gfx(cv); g.fino = true; g.size(w, h, false); await Promise.race([Tres.carga(), espera(5000)]); const full = V.full, colorSpace = { primaries: 'bt709', transfer: 'bt709', matrix: 'bt709', fullRange: false };
  const target = new Mp4Muxer.ArrayBufferTarget(), mux = new Mp4Muxer.Muxer({ target, video: { codec: V.mux, width: w, height: h, frameRate: fps }, ...(A ? { audio: { codec: A.mux, numberOfChannels: 2, sampleRate: 48000 } } : {}), fastStart: 'in-memory', firstTimestampBehavior: 'offset' });
  let err = null, salen = 0; const enc = new VideoEncoder({ output: (c, m) => { salen++; try { mux.addVideoChunk(c, m); } catch (e) { err = err || e; } }, error: e => err = e }); enc.configure(V.cfg); const us = 1e6 / fps; let k = 0;
  try {
    for (const { make, nf } of tramos) {
      const run = make(() => { }); if (run.sc.prep) await run.sc.prep; const per = run.speed / fps / DT; let acc = 1; g.reset(); g.marco(marcoDe(run.id, run.texto)); g.text(run.texto ? lienzoFrase(run.texto, MODE[run.id].cae) : null);
      for (let q = 0; q < nf; q++) {
        while (acc >= 1 - 1e-7 && !run.sc.done) { run.step(); acc -= 1; }
        g.begin(run.look, clamp(acc)); run.sc.draw(g); g.end();
        const ts = { timestamp: Math.round(k * us), duration: Math.round(us) }, f = full ? new VideoFrame(g.yuv(), { ...ts, format: 'I420', codedWidth: w, codedHeight: h, colorSpace }) : new VideoFrame(cv, ts); enc.encode(f, { keyFrame: k % (fps / 2) === 0 }); f.close(); k++; acc += per;
        if (err) throw err; parar(); if (k % 3 === 0) { on(k / fps / total * .97); if (g.gl.isContextLost()) throw new Error('webgl perdido'); await pausa(); }
        // Safari vacía su cola antes de entregar los fotogramas: también se espera a que salgan, con un límite por si los retiene
        while (enc.encodeQueueSize > 8) { await espera(4); if (err) throw err; } if (WK) for (let i = 0; i < 250 && k - salen > 12; i++) { await espera(4); if (err) throw err; }
      }
    }
    await enc.flush(); for (let i = 0; i < 150 && salen < k && !err; i++) await espera(20); if (err) throw err; if (salen < k * .97) throw new Error('faltan fotogramas: ' + salen + ' de ' + k); const dur = k / fps;
    if (A) {
      on(.98); const b = await pista.catch(e => { throw new Error('sonido: ' + (e && e.message)); }), n = Math.min(b.length, Math.round(dur * 48000)), L = b.getChannelData(0), R = b.getChannelData(1); if (A.codifica) await A.codifica(L, R, n, mux, parar).catch(e => { if (String(e && e.message) === 'cancelado') throw e; throw new Error('sonido aac: ' + (e && e.message || e)); }); else { const ae = new AudioEncoder({ output: (c, m) => mux.addAudioChunk(c, m), error: e => err = e }); ae.configure(A.cfg);
      for (let i = 0; i < n; i += 4800) { const m = Math.min(4800, n - i), d = new Float32Array(m * 2); d.set(L.subarray(i, i + m), 0); d.set(R.subarray(i, i + m), m); const a = new AudioData({ format: 'f32-planar', sampleRate: 48000, numberOfFrames: m, numberOfChannels: 2, timestamp: Math.round(i / 48000 * 1e6), data: d }); ae.encode(a); a.close(); if (err) throw err; } await ae.flush(); ae.close(); }
    }
    enc.close(); mux.finalize(); on(1); return { blob: new Blob([target.buffer], { type: 'video/mp4' }), ext: 'mp4', dur, w, h, fps: salen / dur, codec: V.cfg.codec + (A ? '+' + A.cfg.codec : '') };
  } finally { try { if (enc.state !== 'closed') enc.close(); } catch (e) { } const x = g.gl.getExtension('WEBGL_lose_context'); if (x) x.loseContext(); }
}

/* plan B para navegadores sin codificador: graba mientras se reproduce */
function grabadora(canvas, audioStream, fps) {
  const st = canvas.captureStream(fps); if (audioStream) for (const t of audioStream.getAudioTracks()) st.addTrack(t);
  const type = ['video/mp4;codecs=avc1.64002a,mp4a.40.2', 'video/mp4;codecs=avc1,mp4a.40.2', 'video/mp4', 'video/webm;codecs=vp9,opus', 'video/webm'].find(t => typeof MediaRecorder !== 'undefined' && MediaRecorder.isTypeSupported(t)); if (!type) throw new Error('sin-codec');
  const mr = new MediaRecorder(st, { mimeType: type, videoBitsPerSecond: 16e6, audioBitsPerSecond: 192e3 }), parts = []; mr.ondataavailable = e => e.data.size && parts.push(e.data); mr.start(1000);
  return { end: () => new Promise(r => { mr.onstop = () => r({ blob: new Blob(parts, { type }), ext: type.includes('mp4') ? 'mp4' : 'webm' }); mr.stop(); }) };
}

/* varios vídeos en un .zip sin comprimir */
async function hacerZip(files) {
  const T = new Uint32Array(256); for (let i = 0; i < 256; i++) { let c = i; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; T[i] = c; } const out = [], cen = []; let off = 0; const te = new TextEncoder();
  for (const f of files) {
    const d = new Uint8Array(await f.blob.arrayBuffer()), n = te.encode(f.name); let c = -1; for (let i = 0; i < d.length; i++) c = T[(c ^ d[i]) & 255] ^ (c >>> 8); c = (c ^ -1) >>> 0;
    const H = sig => { const b = new DataView(new ArrayBuffer(sig ? 46 : 30)); let p = 0; const u4 = v => { b.setUint32(p, v, true); p += 4; }, u2 = v => { b.setUint16(p, v, true); p += 2; }; u4(sig ? 0x02014b50 : 0x04034b50); if (sig) u2(20); u2(20); u2(0x800); u2(0); u2(0); u2(0x5a21); u4(c); u4(d.length); u4(d.length); u2(n.length); u2(0); if (sig) { u2(0); u2(0); u2(0); u4(0); u4(off); } return new Uint8Array(b.buffer); };
    cen.push(H(true), n); out.push(H(false), n, f.blob); off += 30 + n.length + d.length;
  }
  const cs = cen.reduce((a, b) => a + b.length, 0), e = new DataView(new ArrayBuffer(22)); e.setUint32(0, 0x06054b50, true); e.setUint16(8, files.length, true); e.setUint16(10, files.length, true); e.setUint32(12, cs, true); e.setUint32(16, off, true); return new Blob([...out, ...cen, e.buffer], { type: 'application/zip' });
}
