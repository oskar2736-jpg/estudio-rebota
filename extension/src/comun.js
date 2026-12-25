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
  s.innerHTML = '<style>div{width:290px;box-sizing:border-box;padding:16px;border-radius:18px;background:#17161b;color:#f5f3f7;font:15px/1.4 system-ui,sans-serif;box-shadow:0 10px 40px rgb(0 0 0/.45)}b{display:block;margin-bottom:4px}p{margin:0}nav{display:flex;flex-wrap:wrap;gap:8px;margin-top:12px}button{font:600 14px system-ui,sans-serif;padding:9px 13px;border:0;border-radius:11px;background:#2c2a33;color:#f5f3f7;cursor:pointer}</style><div role="status"><b>Rebota</b><p></p><nav id="q" hidden><button style="background:#ffbf4d;color:#120d0a"></button></nav><nav id="n"><button>Guardar vídeo</button><button>Copiar texto</button><button>Copiar informe</button><button>Cerrar</button></nav></div>';
  const [g, t, inf, x] = s.querySelectorAll('#n button'), p = s.querySelector('p'), nav = s.querySelector('#n'), preg = s.querySelector('#q'); preg.style.display = 'none';
  g.onclick = () => { const a = document.createElement('a'); a.href = URL.createObjectURL(video); a.download = video.name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 60e3); };
  t.onclick = async () => { try { await navigator.clipboard.writeText(texto); t.textContent = 'Copiado'; } catch (e) { t.textContent = 'No se ha podido'; } };
  const t0 = Date.now(), log = []; let ult = '';
  inf.onclick = async () => { try { await navigator.clipboard.writeText(['Rebota ' + chrome.runtime.getManifest().version, location.pathname, ...log].join('\n')); inf.textContent = 'Copiado'; } catch (e) { inf.textContent = 'No se ha podido'; } };
  const nota = m => { if (m === ult) return; ult = m; log.push(((Date.now() - t0) / 1000).toFixed(1) + 's ' + m + (document.hasFocus() ? '' : ' [sin foco]') + (document.hidden ? ' [oculta]' : '')); if (log.length > 80) log.splice(10, 1); };
  x.onclick = () => c.remove(); document.documentElement.append(c); nav.hidden = true; nav.style.display = 'none';
  const di = (m, fin) => { nota(m); p.textContent = m; nav.style.display = fin ? 'flex' : 'none'; c.dataset.paso = m; };
  di.nota = nota;
  /* pregunta con un solo botón: espera a que la persona lo pulse */
  di.pide = (m, b) => new Promise(ok => { di(m); const k = preg.querySelector('button'); k.textContent = b; preg.style.display = 'flex'; k.onclick = () => { preg.style.display = 'none'; ok(true); }; });
  return di;
}

/* ---- programar ---- «cuando» es «2026-12-27T18»: siempre horas enteras y hora de este ordenador */
const leeCuando = s => { const m = /^(\d{4})-(\d\d)-(\d\d)T(\d\d)$/.exec(s || ''); return m ? { a: +m[1], m: +m[2], d: +m[3], h: +m[4], fecha: new Date(+m[1], m[2] - 1, +m[3], +m[4]) } : null; };
const diceCuando = c => c.fecha.toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long' }) + ' a las ' + c.h + ':00';
/* meses en español e inglés, por sus tres primeras letras */
const MES = { ene: 1, jan: 1, feb: 2, mar: 3, abr: 4, apr: 4, may: 5, jun: 6, jul: 7, ago: 8, aug: 8, sep: 9, set: 9, oct: 10, nov: 11, dic: 12, dec: 12 };
const leeMes = t => { for (const w of String(t).toLowerCase().match(/[a-zñáéíóú]{3,}/g) || []) if (MES[w.slice(0, 3)] && /^(ene|enero|jan|january|feb|febrero|february|mar|marzo|march|abr|abril|apr|april|may|mayo|jun|junio|june|jul|julio|july|ago|agosto|aug|august|sep|sept|septiembre|setiembre|september|set|oct|octubre|october|nov|noviembre|november|dic|diciembre|dec|december)$/.test(w)) return MES[w.slice(0, 3)]; return 0; };
/* una fecha escrita de cualquier manera. Si es sólo números hace falta saber el orden: sin él no se adivina */
function leeFecha(t, orden) {
  t = String(t || ''); let m = /(\d{4})-(\d{1,2})-(\d{1,2})/.exec(t); if (m) return { a: +m[1], m: +m[2], d: +m[3] };
  m = /(\d{1,2})[/.-](\d{1,2})[/.-](\d{4})/.exec(t); if (m) return orden === 'mes' ? { a: +m[3], m: +m[1], d: +m[2] } : orden === 'dia' || +m[1] > 12 ? { a: +m[3], m: +m[2], d: +m[1] } : null;
  const a = /\b(20\d\d)\b/.exec(t), mes = leeMes(t), d = /(^|[^\d:])(\d{1,2})(?![\d:])/.exec(t.replace(/\b20\d\d\b/, ' ')); return a && mes && d ? { a: +a[1], m: mes, d: +d[2] } : null;
}
const mismoDia = (f, c) => !!f && f.a === c.a && f.m === c.m && f.d === c.d;
/* «18:00», «6:00 PM», «6:00 p. m.» → minutos del día */
const leeHora = t => { const m = /(\d{1,2}):(\d\d)\s*([ap])?/i.exec(String(t || '').replace(/[\u00a0\u202f]/g, ' ')); if (!m) return -1; let h = +m[1]; if (m[3]) h = h % 12 + (/p/i.test(m[3]) ? 12 : 0); return h * 60 + +m[2]; };
/* si la web enseña su zona horaria y no es la de este ordenador, la hora saldría cambiada */
const zonaMal = (t, c) => { const m = /(?:GMT|UTC)\s*([+\-−])\s*(\d{1,2}):?(\d\d)?/.exec(t || ''); if (!m) return false; const z = (m[1] === '+' ? 1 : -1) * (+m[2] * 60 + +(m[3] || 0)); return z !== -c.fecha.getTimezoneOffset() && z !== -new Date().getTimezoneOffset(); };
const apunta = estado => chrome.runtime.sendMessage({ que: 'programado', estado }).catch(() => null);
const temprano = c => c.fecha - Date.now() < 21 * 60e3;
