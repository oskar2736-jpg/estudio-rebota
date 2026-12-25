/* abre la pestaña de la red y recuerda cuál es: sólo esa pestaña recibe el vídeo */
const WEB = { Instagram: 'https://www.instagram.com/', TikTok: 'https://www.tiktok.com/tiktokstudio/upload' }, CADUCA = 20 * 60e3;
const lee = async () => (await chrome.storage.local.get('envio')).envio;
const borra = () => chrome.storage.local.clear();
chrome.runtime.onMessage.addListener((m, de, resp) => {
  (async () => {
    const pid = de.tab && de.tab.id;
    if (m.que === 'abre' && WEB[m.red] && /^https:\/\/oskar2736-jpg\.github\.io\/estudio-rebota\//.test(de.url || '')) {
      const e = await lee(); if (!e) return { ok: false };
      const t = await chrome.tabs.create({ url: 'about:blank', openerTabId: pid, index: de.tab.index + 1 });
      await chrome.storage.local.set({ envio: { ...e, tab: t.id } }); await chrome.tabs.update(t.id, { url: WEB[m.red] }); return { ok: true };
    }
    if (m.que === 'hay') { const e = await lee(); if (!e || !e.tab) return null; if (Date.now() - e.hora > CADUCA) { await borra(); return null; } return e.tab === pid ? e : null; }
    if (m.que === 'hecho') { const e = await lee(); if (e && e.tab === pid) await borra(); return { ok: true }; }
    return null;
  })().then(resp, () => resp(null));
  return true;
});
/* si se cierra la pestaña o el navegador, no queda ningún vídeo guardado */
chrome.tabs.onRemoved.addListener(async id => { const e = await lee(); if (e && e.tab === id) borra(); });
chrome.runtime.onStartup.addListener(borra);
