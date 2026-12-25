/* abre la red (o varias) y recuerda en qué pestañas: sólo esas pestañas reciben el vídeo */
const WEB = { Instagram: 'https://www.instagram.com/', TikTok: 'https://www.tiktok.com/tiktokstudio/upload', YouTube: 'https://www.youtube.com/upload' }, CADUCA = 20 * 60e3;
const lee = async () => (await chrome.storage.local.get('envio')).envio;
const borra = async () => { const t = await chrome.storage.local.get(null); await chrome.storage.local.remove(Object.keys(t).filter(k => k === 'envio' || /^v\d+$/.test(k))); };
/* lo programado se queda guardado: agenda = { «2026-12-27T18»: { nombre, redes: { TikTok: 'va' | 'ok' | 'no' } } } y en qué pestaña se está haciendo cada cosa */
const META = 'https://business.facebook.com/latest/reels_composer', CUANDO = /^\d{4}-\d\d-\d\dT\d\d$/;
const pon = f => enCola(async () => { const { agenda = {}, curso = {} } = await chrome.storage.local.get(['agenda', 'curso']); if (f(agenda, curso) !== false) await chrome.storage.local.set({ agenda, curso }); });
const marca = (id, estado, fin) => pon((ag, cu) => { const c = cu[id]; if (!c) return false; const x = ag[c.cuando]; if (x && x.redes[c.red] !== 'ok') x.redes[c.red] = estado; if (fin) delete cu[id]; });
/* los cambios van de uno en uno, para que dos pestañas no se pisen */
let cola = Promise.resolve(); const enCola = f => { const p = cola.then(f); cola = p.catch(() => { }); return p; };
const quita = id => enCola(async () => { const e = await lee(); if (!e || !e.tabs || !e.tabs[id]) return; delete e.tabs[id]; if (Object.keys(e.tabs).length) await chrome.storage.local.set({ envio: e }); else await borra(); });
const deCasa = u => /^https:\/\/oskar2736-jpg\.github\.io\/estudio-rebota\//.test(u || '');
let turno = null, abriendo = Promise.resolve();
/* dos ventanas, una a cada lado. Si no caben enteras se montan un poco: Chrome frena las que quedan tapadas del todo, e Instagram cambia de forma por debajo de unos 800 puntos */
async function ventanas(pan, redes, prog) {
  /* con tres, la de YouTube va en medio y es más alta: asoma por abajo y así Chrome no la frena */
  const [x, y, w, H] = pan.map(Math.round), tres = redes.length > 2, h = tres ? H - 110 : H, an = Math.min(Math.max(Math.floor(w / 2), 1000), Math.max(w - 120, 500)), abre = (left, url, alto = h) => chrome.windows.create({ url, left, top: y, width: an, height: alto, focused: true }).catch(() => chrome.windows.create({ url, focused: true }));
  const sitio = { YouTube: tres ? x + Math.floor((w - an) / 2) : x + w - an, TikTok: redes.includes('Instagram') || redes.length < 2 ? x + w - an : x, Instagram: x }, van = {};
  for (const r of ['YouTube', 'TikTok', 'Instagram']) if (redes.includes(r)) van[r] = (await abre(sitio[r], prog && r === 'Instagram' ? META : WEB[r], r === 'YouTube' ? H : h)).tabs[0].id;      // Instagram, la última: es la que necesita estar delante
  return van;
}
chrome.runtime.onMessage.addListener((m, de, resp) => {
  (async () => {
    const pid = de.tab && de.tab.id;
    if (m.que === 'abre' && (WEB[m.red] || m.red === 'Ambos' || m.red === 'Tres') && deCasa(de.url)) {
      const e = await lee(); if (!e) return { ok: false };
      /* directamente con su dirección: si se abre vacía, el cursor se queda en la barra de direcciones y la página nunca tiene el foco */
      const p = (async () => {
        const cuando = CUANDO.test(e.cuando || '') ? e.cuando : null, todas = m.red === 'Ambos' ? ['Instagram', 'TikTok'] : ['Instagram', 'TikTok', 'YouTube'], redes = cuando ? todas.filter(r => e.redes.includes(r)) : todas;
        if (cuando) await pon(ag => { const x = ag[cuando] ||= { nombre: e.nombre, redes: {} }; for (const r of redes) if (x.redes[r] !== 'ok') x.redes[r] = 'va'; });
        const van = m.red === 'Ambos' || m.red === 'Tres' ? await ventanas(m.pan, redes, !!cuando) : { [m.red]: (await chrome.tabs.create({ url: WEB[m.red], openerTabId: pid, index: de.tab.index + 1 })).id };
        const tabs = {}; for (const r in van) tabs[van[r]] = r; await enCola(() => chrome.storage.local.set({ envio: { ...e, tabs } })); if (cuando) await pon((ag, cu) => { for (const r in van) cu[van[r]] = { cuando, red: r }; });
      })(); abriendo = p.catch(() => { }); await p; return { ok: true };
    }
    if (m.que === 'hay') { await abriendo; const e = await lee(); if (!e || !e.tabs) return null; if (Date.now() - e.hora > CADUCA) { await borra(); return null; } return e.tabs[pid] ? { ...e, red: e.tabs[pid] } : null; }
    /* cómo ha quedado lo que se estaba programando en esa pestaña */
    if (m.que === 'programado' && ['va', 'pulsado', 'ok', 'no'].includes(m.estado)) { if (m.estado === 'pulsado') await pon((ag, cu) => { if (!cu[pid]) return false; cu[pid].pulsado = Date.now(); }); else await marca(pid, m.estado, m.estado === 'ok'); return { ok: true }; }
    if (m.que === 'curso') { const { curso = {} } = await chrome.storage.local.get('curso'); return curso[pid] || null; }
    if (m.que === 'agenda' && deCasa(de.url)) { if (CUANDO.test(m.cuando || '')) await pon(ag => { if (m.haz === 'quita') delete ag[m.cuando]; else if (m.haz === 'ok' && ag[m.cuando]) for (const r in ag[m.cuando].redes) ag[m.cuando].redes[r] = 'ok'; else return false; }); return (await chrome.storage.local.get('agenda')).agenda || {}; }
    if (m.que === 'hecho') { await quita(pid); return { ok: true }; }
    if (m.que === 'turno') { if (turno && turno.pid !== pid && Date.now() - turno.hora < 15e3) return null; turno = { pid, hora: Date.now() }; if (de.tab.active) await chrome.windows.update(de.tab.windowId, { focused: true }); return { ok: true }; }
    if (m.que === 'suelta') { if (turno && turno.pid === pid) turno = null; return { ok: true }; }
    return null;
  })().then(resp, () => resp(null));
  return true;
});
/* si se cierra la pestaña o el navegador, no queda ningún vídeo guardado */
chrome.tabs.onRemoved.addListener(id => { quita(id); marca(id, 'no', true); });
chrome.runtime.onStartup.addListener(() => { borra(); pon((ag, cu) => { for (const k in cu) delete cu[k]; for (const k in ag) for (const r in ag[k].redes) if (ag[k].redes[r] === 'va') ag[k].redes[r] = 'no'; }); });
