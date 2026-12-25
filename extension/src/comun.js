/* herramientas de todas las webs. Nada de esto actúa si la pestaña no la ha abierto Estudio Rebota */
const espera = ms => new Promise(r => setTimeout(r, ms));
const visible = e => { if (!e || !e.isConnected) return false; const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 && getComputedStyle(e).visibility !== 'hidden'; };
const hasta = async (f, ms, cada = 300) => { const t = Date.now(); for (; ;) { const r = await f(); if (r) return r; if (Date.now() - t > ms) return null; await espera(cada); } };
const pulsable = e => e && (e.closest('button,a,[role=button],[role=link],[role=menuitem]') || e);
/* lo que se puede pulsar cuyo texto es exactamente ese. Primero los botones de verdad: Instagram los mete dentro de recuadros con el mismo texto, y pulsar el recuadro no hace nada */
const PULSA = 'button,a,[role=button],[role=link],[role=menuitem]';
const conTexto = (re, raiz = document) => {
  const vale = e => { const t = e.textContent.trim(); return t.length < 40 && re.test(t) && visible(e); };
  const b = [...raiz.querySelectorAll(PULSA)].filter(vale); if (b.length) return b.find(e => !e.querySelector(PULSA)) || b[0];
  const l = [...raiz.querySelectorAll('span,div')].filter(vale); return l.length ? pulsable(l.find(e => !e.childElementCount) || l[l.length - 1]) : null;
};
const conIcono = (re, raiz = document) => { for (const e of raiz.querySelectorAll('svg[aria-label],[role=button][aria-label],button[aria-label],a[aria-label]')) if (re.test(e.getAttribute('aria-label').trim()) && visible(e)) return pulsable(e); return null; };

/* pulsación completa, para los botones que no hacen caso a un clic simple */
function toca(e) { const r = e.getBoundingClientRect(), o = { bubbles: true, cancelable: true, composed: true, view: window, clientX: r.x + r.width / 2, clientY: r.y + r.height / 2, button: 0, pointerId: 1, isPrimary: true }; for (const t of ['pointerover', 'mouseover', 'pointerdown', 'mousedown', 'pointerup', 'mouseup', 'click']) e.dispatchEvent(new (t.startsWith('p') ? PointerEvent : MouseEvent)(t, { ...o, buttons: /down/.test(t) ? 1 : 0 })); }

async function recoge(red) {
  let e = null; for (let i = 0; i < 4 && !e; i++) { try { e = await chrome.runtime.sendMessage({ que: 'hay' }); } catch (x) { return null; } if (!e) await espera(400); }
  if (!e || e.red !== red) return null;
  const partes = []; for (let i = 0; i < e.n; i++) { const k = 'v' + i, s = (await chrome.storage.local.get(k))[k]; if (!s) return null; const b = atob(s), u = new Uint8Array(b.length); for (let j = 0; j < b.length; j++) u[j] = b.charCodeAt(j); partes.push(u); }
  return { ...e, video: new File(partes, e.nombre, { type: e.tipo, lastModified: Date.now() }) };
}
const hecho = () => chrome.runtime.sendMessage({ que: 'hecho' }).catch(() => { });

function mete(input, video) { const d = new DataTransfer(); d.items.add(video); input.files = d.files; input.dispatchEvent(new Event('input', { bubbles: true })); input.dispatchEvent(new Event('change', { bubbles: true })); }

/* con varias redes a la vez sólo una ventana tiene el teclado: se pide turno, se escribe y se suelta */
const pideFondo = que => chrome.runtime.sendMessage({ que }).catch(() => null);
async function conTurno(f, ms = 25e3) {
  const t = await hasta(() => pideFondo('turno'), ms, 200); if (t) await hasta(() => document.hasFocus(), 1200, 50);
  try { return await f(); } finally { if (t) await pideFondo('suelta'); }
}

/* escribe en el editor de la web como si se pegara; si no hace caso, como si se tecleara */
async function escribe(caja, texto) {
  if (caja.tagName === 'TEXTAREA') { Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value').set.call(caja, texto); caja.dispatchEvent(new Event('input', { bubbles: true })); await espera(300); return caja.value === texto; }
  const plano = s => s.replace(/[\s\u200b\ufeff]+/g, ''), quiero = plano(texto), esta = () => plano(caja.innerText || caja.textContent) === quiero;
  const elige = async () => { caja.focus(); const s = getSelection(), r = document.createRange(); r.selectNodeContents(caja); s.removeAllRanges(); s.addRange(r); await espera(150); };
  if (esta()) return true; await elige(); const d = new DataTransfer(); d.setData('text/plain', texto);
  caja.dispatchEvent(new ClipboardEvent('paste', { clipboardData: d, bubbles: true, cancelable: true })); await espera(600); if (esta()) return true;
  await elige(); document.execCommand('insertText', false, texto); await espera(600); return esta();
}

/* cartel pequeño que cuenta lo que pasa y da una salida si algo falla */
function cartel(video, texto) {
  const c = document.createElement('div'); c.style.cssText = 'position:fixed;left:16px;bottom:16px;z-index:2147483647'; const s = c.attachShadow({ mode: 'closed' });
  s.innerHTML = '<style>div{width:290px;box-sizing:border-box;padding:16px;border-radius:18px;background:#17161b;color:#f5f3f7;font:15px/1.4 system-ui,sans-serif;box-shadow:0 10px 40px rgb(0 0 0/.45)}b{display:block;margin-bottom:4px}p{margin:0}nav{display:flex;flex-wrap:wrap;gap:8px;margin-top:12px}button{font:600 14px system-ui,sans-serif;padding:9px 13px;border:0;border-radius:11px;background:#2c2a33;color:#f5f3f7;cursor:pointer}</style><div role="status"><b>Rebota</b><p></p><nav><button>Guardar vídeo</button><button>Copiar texto</button><button>Copiar informe</button><button>Cerrar</button></nav></div>';
  const [g, t, inf, x] = s.querySelectorAll('button'), p = s.querySelector('p'), nav = s.querySelector('nav');
  g.onclick = () => { const a = document.createElement('a'); a.href = URL.createObjectURL(video); a.download = video.name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 60e3); };
  t.onclick = async () => { try { await navigator.clipboard.writeText(texto); t.textContent = 'Copiado'; } catch (e) { t.textContent = 'No se ha podido'; } };
  const t0 = Date.now(), log = []; let ult = '';
  inf.onclick = async () => { try { await navigator.clipboard.writeText(['Rebota ' + chrome.runtime.getManifest().version, location.pathname, ...log].join('\n')); inf.textContent = 'Copiado'; } catch (e) { inf.textContent = 'No se ha podido'; } };
  const nota = m => { if (m === ult) return; ult = m; log.push(((Date.now() - t0) / 1000).toFixed(1) + 's ' + m + (document.hasFocus() ? '' : ' [sin foco]') + (document.hidden ? ' [oculta]' : '')); if (log.length > 80) log.splice(10, 1); };
  x.onclick = () => c.remove(); document.documentElement.append(c); nav.hidden = true; nav.style.display = 'none';
  const di = (m, fin) => { nota(m); p.textContent = m; nav.style.display = fin ? 'flex' : 'none'; c.dataset.paso = m; };
  di.nota = nota; return di;
}
