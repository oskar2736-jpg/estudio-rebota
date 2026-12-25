/* en Estudio Rebota: recibe el vídeo de la página y lo deja listo para la pestaña que se va a abrir */
document.documentElement.dataset.subidor = chrome.runtime.getManifest().version;
const TROZO = 3 * 1024 * 1024;      // múltiplo de 3: los trozos en base64 se pueden volver a unir
const b64 = b => new Promise((ok, mal) => { const r = new FileReader(); r.onload = () => ok(r.result.slice(r.result.indexOf(',') + 1)); r.onerror = mal; r.readAsDataURL(b); });
/* una imagen del vídeo para la portada; sin ella todo sigue igual */
const sacaPortada = v => new Promise(ok => {
  const e = document.createElement('video'), u = URL.createObjectURL(v), fin = x => { clearTimeout(t); e.onseeked = e.onerror = null; e.removeAttribute('src'); URL.revokeObjectURL(u); ok(x); }, t = setTimeout(() => fin(null), 4000);
  e.muted = true; e.preload = 'auto'; e.onerror = () => fin(null); e.onloadeddata = () => { e.currentTime = e.duration * .4; };
  e.onseeked = () => { try { const c = document.createElement('canvas'); c.width = e.videoWidth; c.height = e.videoHeight; c.getContext('2d').drawImage(e, 0, 0); const d = c.toDataURL('image/jpeg', .9); fin(d.slice(d.indexOf(',') + 1)); } catch (x) { fin(null); } }; e.src = u;
});
addEventListener('message', async ev => {
  const m = ev.data; if (ev.source !== window || ev.origin !== location.origin || !m || m.rebota !== 'subir' || !(m.video instanceof Blob)) return;
  let ok = false;
  try {
    { const t = await chrome.storage.local.get(null); await chrome.storage.local.remove(Object.keys(t).filter(k => k === 'envio' || /^v\d+$/.test(k))); } let n = 0; const port = m.red !== 'TikTok' && m.red !== 'YouTube' && !m.cuando ? sacaPortada(m.video) : null;
    for (let i = 0; i < m.video.size; i += TROZO) await chrome.storage.local.set({ ['v' + n++]: await b64(m.video.slice(i, i + TROZO)) });
    await chrome.storage.local.set({ envio: { n, red: m.red, nombre: String(m.nombre), tipo: 'video/mp4', texto: String(m.texto || ''), portada: await port, hora: Date.now(), ...(m.cuando ? { cuando: String(m.cuando), redes: [].concat(m.redes || []).map(String) } : {}) } });
    const r = await chrome.runtime.sendMessage({ que: 'abre', red: m.red, pan: [screen.availLeft || 0, screen.availTop || 0, screen.availWidth, screen.availHeight] }); ok = !!(r && r.ok);
  } catch (e) { }
  postMessage({ rebota: 'subida', ok, id: m.id }, location.origin);
});

/* la agenda: la página pregunta qué hay programado y se entera al momento de los cambios */
const cuenta = agenda => postMessage({ rebota: 'agenda', agenda: agenda || {} }, location.origin);
chrome.storage.onChanged.addListener((c, donde) => { if (donde === 'local' && c.agenda) cuenta(c.agenda.newValue); });
addEventListener('message', async ev => { const m = ev.data; if (ev.source !== window || ev.origin !== location.origin || !m || m.rebota !== 'agenda?') return; try { cuenta(await chrome.runtime.sendMessage({ que: 'agenda', cuando: m.cuando, haz: m.haz })); } catch (e) { } });
