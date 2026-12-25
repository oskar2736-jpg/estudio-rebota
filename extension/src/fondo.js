/* abre la red (o varias) y recuerda en qué pestañas: sólo esas pestañas reciben el vídeo */
const WEB = { Instagram: 'https://www.instagram.com/', TikTok: 'https://www.tiktok.com/tiktokstudio/upload', YouTube: 'https://www.youtube.com/upload' }, CADUCA = 20 * 60e3;
const lee = async () => (await chrome.storage.local.get('envio')).envio;
const borra = () => chrome.storage.local.clear();
/* los cambios van de uno en uno, para que dos pestañas no se pisen */
let cola = Promise.resolve(); const enCola = f => { const p = cola.then(f); cola = p.catch(() => { }); return p; };
const quita = id => enCola(async () => { const e = await lee(); if (!e || !e.tabs || !e.tabs[id]) return; delete e.tabs[id]; if (Object.keys(e.tabs).length) await chrome.storage.local.set({ envio: e }); else await borra(); });
let turno = null, abriendo = Promise.resolve();
/* dos ventanas, una a cada lado. Si no caben enteras se montan un poco: Chrome frena las que quedan tapadas del todo, e Instagram cambia de forma por debajo de unos 800 puntos */
async function ventanas(pan, tres) {
  /* con tres, la de YouTube va en medio y es más alta: asoma por abajo y así Chrome no la frena */
  const [x, y, w, H] = pan.map(Math.round), h = tres ? H - 110 : H, an = Math.min(Math.max(Math.floor(w / 2), 1000), Math.max(w - 120, 500)), abre = (left, url, alto = h) => chrome.windows.create({ url, left, top: y, width: an, height: alto, focused: true }).catch(() => chrome.windows.create({ url, focused: true }));
  const c = tres && await abre(x + Math.floor((w - an) / 2), WEB.YouTube, H), b = await abre(x + w - an, WEB.TikTok), a = await abre(x, WEB.Instagram);      // Instagram, la última: es la que necesita estar delante
  return { Instagram: a.tabs[0].id, TikTok: b.tabs[0].id, ...(c ? { YouTube: c.tabs[0].id } : {}) };
}
chrome.runtime.onMessage.addListener((m, de, resp) => {
  (async () => {
    const pid = de.tab && de.tab.id;
    if (m.que === 'abre' && (WEB[m.red] || m.red === 'Ambos' || m.red === 'Tres') && /^https:\/\/oskar2736-jpg\.github\.io\/estudio-rebota\//.test(de.url || '')) {
      const e = await lee(); if (!e) return { ok: false };
      /* directamente con su dirección: si se abre vacía, el cursor se queda en la barra de direcciones y la página nunca tiene el foco */
      const p = (async () => {
        const van = m.red === 'Ambos' || m.red === 'Tres' ? await ventanas(m.pan, m.red === 'Tres') : { [m.red]: (await chrome.tabs.create({ url: WEB[m.red], openerTabId: pid, index: de.tab.index + 1 })).id };
        const tabs = {}; for (const r in van) tabs[van[r]] = r; await enCola(() => chrome.storage.local.set({ envio: { ...e, tabs } }));
      })(); abriendo = p.catch(() => { }); await p; return { ok: true };
    }
    if (m.que === 'hay') { await abriendo; const e = await lee(); if (!e || !e.tabs) return null; if (Date.now() - e.hora > CADUCA) { await borra(); return null; } return e.tabs[pid] ? { ...e, red: e.tabs[pid] } : null; }
    if (m.que === 'hecho') { await quita(pid); return { ok: true }; }
    if (m.que === 'turno') { if (turno && turno.pid !== pid && Date.now() - turno.hora < 15e3) return null; turno = { pid, hora: Date.now() }; if (de.tab.active) await chrome.windows.update(de.tab.windowId, { focused: true }); return { ok: true }; }
    if (m.que === 'suelta') { if (turno && turno.pid === pid) turno = null; return { ok: true }; }
    return null;
  })().then(resp, () => resp(null));
  return true;
});
/* si se cierra la pestaña o el navegador, no queda ningún vídeo guardado */
chrome.tabs.onRemoved.addListener(quita);
chrome.runtime.onStartup.addListener(borra);
