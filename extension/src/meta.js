/* Instagram sólo deja programar desde el ordenador en Meta Business Suite: añadir vídeo → descripción → Siguiente hasta el final → Programar.
   Compartir no se pulsa nunca; Programar, sólo si la página enseña justo el día y la hora pedidos */
(async () => {
  const e = await recoge('Instagram');
  if (!e) { const c = await pideFondo('curso'); if (c && c.pulsado && Date.now() - c.pulsado < 5 * 60e3 && !/\/reels_composer|login/.test(location.pathname)) apunta('ok'); return; } const c = leeCuando(e.cuando); if (!c) return; const di = cartel(e.video, e.texto), dia = diceCuando(c);
  const PROG = /^(programar|schedule)$/i, SIG = /^(siguiente|next)$/i, nom = b => b.textContent.trim() || (b.getAttribute('aria-label') || '').trim(), apagado = b => b.disabled || b.getAttribute('aria-disabled') === 'true';
  const botones = re => [...document.querySelectorAll('button,[role=button],[role=radio]')].filter(b => visible(b) && re.test(nom(b))), enSitio = () => /\/reels_composer/.test(location.pathname);
  const veo = () => ' Botones que veo: ' + [...new Set([...document.querySelectorAll('button,[role=button]')].filter(visible).map(b => nom(b).slice(0, 24)))].filter(Boolean).slice(0, 14).join(', ') + '.';
  /* al final: ha salido el aviso de programado, o Meta ha vuelto al calendario después de pulsar Programar */
  let pulsado = false, opcion = null; document.addEventListener('click', x => { const b = x.target.closest && x.target.closest('button,[role=button]'); if (b && opcion && b !== opcion && !b.contains(opcion) && PROG.test(nom(b))) { pulsado = true; apunta('pulsado'); } }, true);
  const aviso = () => [...document.querySelectorAll('[role=dialog],[role=alert],[role=alertdialog],h1,h2,[role=heading]')].filter(visible).some(x => /reel programado|se ha programado|has programado|se programó|reel scheduled|been scheduled|you scheduled/i.test(x.textContent));
  const vigila = async ms => { const ok = await hasta(() => pulsado && (aviso() || !enSitio()), ms, 300); await apunta(ok ? 'ok' : 'no'); if (ok) di('Programado para el ' + dia + '.', true); return ok; };
  const mano = m => { di(m + ' Pon tú el ' + dia + ' y pulsa Programar.', true); return vigila(15 * 60e3); };

  /* entrar: puede pedir iniciar sesión y luego dejarte en la portada de Business Suite */
  const anade = () => botones(/^(añadir|agregar|subir) v[ií]deo$|^(add|upload) video$/i)[0]; di('Abriendo Meta Business Suite…');
  const quita = () => { for (const d of [...document.querySelectorAll('[role=dialog]')].filter(visible)) { const n = conTexto(/^(ahora no|not now)$/i, d); if (n) n.click(); } };
  const vuelve = async () => { let n = 0; try { n = +sessionStorage.rebota || 0; sessionStorage.rebota = n + 1; } catch (x) { } if (n < 3) { location.href = 'https://business.facebook.com/latest/reels_composer'; await espera(20e3); } };
  let b = await hasta(() => { quita(); return anade(); }, 20e3);
  if (!b) { if (!enSitio() && /\/latest\//.test(location.pathname)) await vuelve(); di('Para programar en Instagram hace falta Meta Business Suite. Inicia sesión y conecta tu Instagram (cuenta de creador o empresa), y sigo yo.', true); di.nota(veo()); b = await hasta(async () => { quita(); if (!enSitio() && /\/latest\/(home|content_calendar|posts)/.test(location.pathname)) await vuelve(); return anade(); }, 15 * 60e3, 1000); }
  if (!b) { await apunta('no'); return di('No encuentro el botón Añadir vídeo.' + veo(), true); }

  /* dónde se publica: la primera vez lo confirma la persona, y mientras Meta enseñe lo mismo no se vuelve a preguntar */
  const destino = () => { const t = [...document.querySelectorAll('span,div,label,h2,h3,[role=heading]')].find(x => !x.childElementCount && /^(publicar en|post to)\s*\*?$/i.test(x.textContent.trim()) && visible(x)); let z = t; for (let k = 0; k < 6 && z; k++) { const s = z.textContent.replace(t.textContent, '').replace(/\s+/g, ' ').trim(); if (s) return s.slice(0, 160); z = z.parentElement; } return ''; };
  await espera(1200); const memo = (await chrome.storage.local.get('destino')).destino || null; let donde = destino(), sabido = !!donde && !!memo && memo.donde === donde; di.nota('publicar en: ' + donde);
  const pregunta = async () => { await di.pide('En «Publicar en», deja marcado sólo tu Instagram y pulsa Seguir. Si dejas también Facebook, saldrá en los dos.' + (sabido ? '' : ' Sólo te lo pregunto esta vez.'), 'Seguir'); donde = destino(); };
  if (!sabido) await pregunta();

  /* el vídeo */
  di('Poniendo el vídeo…'); let input = null; document.dispatchEvent(new Event('rebota-elige'));
  const suelto = () => document.querySelector('input[data-rebota-video]') || [...document.querySelectorAll('input[type=file]')].find(i => /video|mp4/.test(i.accept || ''));
  for (let k = 0; k < 4 && !input; k++) { b = anade(); if (b) k % 2 ? toca(b) : b.click(); input = await hasta(() => { const s = suelto(); if (s) return s; const o = [...document.querySelectorAll('[role=menuitem],[role=dialog] [role=button]')].filter(visible).find(x => /^(subir|cargar) desde (el )?(ordenador|computadora|equipo|escritorio)|^upload from (computer|desktop)/i.test(x.textContent.trim())); if (o) o.click(); return null; }, 4e3, 200); }
  document.dispatchEvent(new Event('rebota-elegido'));
  if (!input) { await apunta('no'); return di('Meta no me deja poner el vídeo. Guárdalo y añádelo a mano.' + veo(), true); }
  mete(input, e.video); hecho();

  /* la descripción */
  const caja = () => { const l = [...document.querySelectorAll('[contenteditable=true],textarea')].filter(visible); return l.find(x => /descri|texto|caption|write|escrib/i.test((x.getAttribute('aria-label') || '') + (x.getAttribute('aria-placeholder') || '') + (x.placeholder || ''))) || l[0]; };
  di('Escribiendo la descripción…'); await hasta(caja, 20e3); const okD = await conTurno(async () => { for (let k = 0; k < 3; k++) { const x = caja(); if (x && await escribe(x, e.texto)) return true; await espera(400); } return false; });
  if (!okD) { await di.pide('No he podido poner la descripción. Pégala con Ctrl + V y pulsa Seguir.', 'Seguir'); }

  /* Siguiente hasta el paso de compartir. Siguiente se enciende cuando el vídeo ha terminado de subir */
  const sig = () => botones(SIG).pop(), prog = () => botones(PROG)[0]; di('Subiendo el vídeo a Meta…'); const tope = Date.now() + 12 * 60e3; let falla = 0;
  while (!prog() && Date.now() < tope) {
    const s = sig(); if (!s || apagado(s)) { await espera(500); continue; }
    di('Pasando las pantallas…'); const antes = [...document.querySelectorAll('h1,h2,h3,[role=heading]')].filter(visible).map(x => x.textContent).join(); await conTurno(async () => { falla % 2 ? toca(s) : s.click(); await espera(400); }, 5e3);
    const ok = await hasta(() => prog() || [...document.querySelectorAll('h1,h2,h3,[role=heading]')].filter(visible).map(x => x.textContent).join() !== antes, 5e3, 150); falla = ok ? 0 : falla + 1; if (falla === 5) di.nota('Siguiente no responde.' + veo()); await espera(900);
  }
  if (!prog()) return mano('No llego a la opción de programar.' + veo());

  /* el día y la hora */
  di('Eligiendo el día y la hora…'); const orden = p => /^\s*m/i.test(p) ? 'mes' : 'dia', fechaDe = i => leeFecha(i.value, orden(i.placeholder || (/^en-US|^en$/i.test(document.documentElement.lang) ? 'mm' : 'dd')));
  const dias = () => [...document.querySelectorAll('input')].filter(visible).filter(i => /^\s*(dd?|mm?)\s*[/.-]\s*(dd?|mm?)\s*[/.-]\s*(a|y)+\s*$/i.test(i.placeholder || '') || /20\d\d/.test(i.value) && fechaDe(i));
  const giros = re => [...document.querySelectorAll('input[aria-label],[role=spinbutton][aria-label]')].filter(i => visible(i) && re.test(i.getAttribute('aria-label').trim())), hs = () => giros(/^(hours?|horas?)$/i), ms = () => giros(/^(minutes?|minutos?)$/i), ap = () => giros(/^(meridiem|meridiano|a\.?\s?m\.?\s?[/o]\s?p\.?\s?m\.?)$/i);
  opcion = prog(); for (const f of [x => x.click(), toca, x => { const r = x.querySelector('input'); if (r) r.click(); }]) { if (dias().length && hs().length) break; f(opcion); await hasta(() => dias().length && hs().length, 4e3, 150); }
  if (!dias().length || !hs().length) return mano('No encuentro el calendario.' + veo());
  const val = i => { const n = i.getAttribute('aria-valuenow'); return i.value !== undefined && i.value !== '' ? i.value : n || ''; };
  const horaDe = k => { let h = parseInt(val(hs()[k]), 10); const m = parseInt(val(ms()[k]), 10), a = ap()[k]; if (a) h = h % 12 + (/p/i.test(val(a)) ? 12 : 0); return h * 60 + m; };
  /* cada fila de día y hora es un sitio donde se publica */
  const bien = () => { const d = dias(), n = d.length; return n > 0 && hs().length === n && ms().length === n && d.every((x, k) => mismoDia(fechaDe(x), c) && horaDe(k) === c.h * 60); };
  const ponDia = async i => {
    if (mismoDia(fechaDe(i), c)) return; i.scrollIntoView({ block: 'center' }); toca(i); i.focus(); const celda = () => [...document.querySelectorAll('[aria-label]')].find(x => visible(x) && x !== i && !x.contains(i) && x.tagName !== 'INPUT' && mismoDia(leeFecha(x.getAttribute('aria-label'), 'nada'), c) && x.getAttribute('aria-disabled') !== 'true'); await hasta(() => document.querySelector('[role=grid],[role=gridcell]') || celda(), 2e3, 100);
    for (let k = 0; k < 3; k++) { const x = celda(); if (x) { (x.closest('[role=button],button') || x).click(); if (await hasta(() => mismoDia(fechaDe(i), c), 1200, 100)) break; toca(x); await espera(500); break; } const s = conIcono(/next month|mes siguiente|siguiente mes|próximo mes/i) || conTexto(/next month|mes siguiente|siguiente mes|próximo mes/i); if (!s) break; s.click(); await espera(500); }
  };
  const ponNum = async (i, t, va) => {
    if (va()) return; const pon = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set, tec = k => { for (const y of ['keydown', 'keyup']) i.dispatchEvent(new KeyboardEvent(y, { key: k, code: k, keyCode: { ArrowUp: 38, ArrowDown: 40 }[k] || k.toUpperCase().charCodeAt(0), bubbles: true, cancelable: true })); };
    i.scrollIntoView({ block: 'center' }); i.focus(); if (i.select) i.select(); document.execCommand('insertText', false, t); if (await hasta(va, 700, 80)) return;
    pon.call(i, t); i.dispatchEvent(new Event('input', { bubbles: true })); i.dispatchEvent(new Event('change', { bubbles: true })); if (await hasta(va, 700, 80)) return;
    for (const k of t) tec(k); if (await hasta(va, 500, 80)) return; for (let k = 0; k < 60 && !va(); k++) { tec('ArrowUp'); await espera(40); }
  };
  await conTurno(async () => {
    for (let v = 0; v < 3 && !bien(); v++) { for (let k = 0; k < dias().length; k++) { await ponDia(dias()[k]); await espera(200); const doce = !!ap()[k];
      await ponNum(hs()[k], String(doce ? c.h % 12 || 12 : c.h).padStart(2, '0'), () => parseInt(val(hs()[k]), 10) === (doce ? c.h % 12 || 12 : c.h)); await ponNum(ms()[k], '00', () => parseInt(val(ms()[k]), 10) === 0); if (doce) await ponNum(ap()[k], c.h < 12 ? 'AM' : 'PM', () => /p/i.test(val(ap()[k])) === c.h >= 12); } if (document.activeElement) document.activeElement.blur(); await espera(500); di.nota('puesto: ' + dias().map((x, k) => x.value + ' ' + horaDe(k)).join(' / ')); }
  }, 8e3);
  if (temprano(c)) return mano('Falta muy poco para esa hora.');
  if (!bien()) return mano('No he podido poner el día y la hora.');
  if (sabido && memo.filas !== dias().length) return mano('Ha cambiado dónde se publica: comprueba «Publicar en».');
  if (donde) await chrome.storage.local.set({ destino: { donde, filas: dias().length } });

  /* el botón de abajo, que no es la opción de arriba */
  const final = await hasta(() => { const x = botones(PROG).filter(x => x !== opcion && !x.contains(opcion) && !opcion.contains(x) && x.getAttribute('role') !== 'radio').pop(); return x && !apagado(x) && x; }, 60e3, 300);
  if (!final) return mano('Meta no enciende el botón Programar.' + veo());
  if (!bien()) return mano('Meta ha cambiado el día o la hora.');
  di('Programando para el ' + dia + '…'); pulsado = true; await apunta('pulsado'); final.click(); if (await hasta(() => aviso() || !enSitio(), 30e3, 300)) return vigila(5e3);
  di('Meta no ha confirmado. Mira si pide algo más y pulsa Programar.' + veo(), true); return vigila(15 * 60e3);
})();
