/* en Estudio Rebota: recibe el vídeo de la página y lo deja listo para la pestaña que se va a abrir */
document.documentElement.dataset.subidor = chrome.runtime.getManifest().version;
const TROZO = 3 * 1024 * 1024;      // múltiplo de 3: los trozos en base64 se pueden volver a unir
const b64 = b => new Promise((ok, mal) => { const r = new FileReader(); r.onload = () => ok(r.result.slice(r.result.indexOf(',') + 1)); r.onerror = mal; r.readAsDataURL(b); });
addEventListener('message', async ev => {
  const m = ev.data; if (ev.source !== window || ev.origin !== location.origin || !m || m.rebota !== 'subir' || !(m.video instanceof Blob)) return;
  let ok = false;
  try {
    await chrome.storage.local.clear(); let n = 0;
    for (let i = 0; i < m.video.size; i += TROZO) await chrome.storage.local.set({ ['v' + n++]: await b64(m.video.slice(i, i + TROZO)) });
    await chrome.storage.local.set({ envio: { n, red: m.red, nombre: String(m.nombre), tipo: 'video/mp4', texto: String(m.texto || ''), hora: Date.now() } });
    const r = await chrome.runtime.sendMessage({ que: 'abre', red: m.red }); ok = !!(r && r.ok);
  } catch (e) { }
  postMessage({ rebota: 'subida', ok, id: m.id }, location.origin);
});
