/* meter el vídeo → descripción. Publicar no se pulsa nunca sin día y hora puestos; Programar, sólo si se ha pedido día y hora y la página enseña justo esos */
(async () => {
  /* al programar, TikTok salta a la lista de vídeos: si esa página carga de nuevo, aquí se apunta que ha salido bien */
  const enLista = () => /\/tiktokstudio\/content/.test(location.pathname);
  if (enLista()) { const c = await pideFondo('curso'); if (c && c.pulsado && Date.now() - c.pulsado < 5 * 60e3) apunta('ok'); return; }
  const e = await recoge('TikTok'); if (!e) return; const c0 = leeCuando(e.cuando); const di = cartel(e.video, e.texto);
  const sitio = () => location.pathname.includes('upload') && [...document.querySelectorAll('input[type=file]')].find(i => /video|mp4/.test(i.accept || ''));
  di('Buscando la ventana de subir…'); let input = await hasta(sitio, 20e3);
  if (!input) { di('Si TikTok te pide iniciar sesión, hazlo y sigo yo.'); input = await hasta(sitio, 15 * 60e3, 700); }
  if (!input) return di('No encuentro dónde subirlo. Guarda el vídeo y arrástralo a mano.', true);
  await espera(800); input = sitio() || input; di('Poniendo el vídeo…'); mete(input, e.video); hecho();
  const caja = () => [...document.querySelectorAll('[contenteditable=true]')].find(visible), c = await hasta(caja, 90e3, 500);
  if (!c) return di('Si no ves el vídeo, guárdalo y arrástralo a mano. La descripción se pega con Ctrl + V.', true);
  await espera(1500); const ok = await conTurno(async () => await escribe(caja() || c, e.texto) || await escribe(caja() || c, e.texto));      // TikTok pone antes el nombre del archivo
  if (c0) return programa(di, c0, ok, enLista);
  di(ok ? 'Todo listo. Revísalo y pulsa Publicar.' : 'El vídeo está puesto. Cambia la descripción pegándola con Ctrl + V y pulsa Publicar.', true);
})();


async function programa(di, c, okDesc, enLista) {
  const dia = diceCuando(c), PROG = /^(programar|schedule)$/i, mano = async m => { di(m + ' Pon tú el ' + dia + ' y pulsa Programar.', true); return vigila(15 * 60e3); };
  const boton = () => { const l = [...document.querySelectorAll('[data-e2e=post_video_button]')].filter(visible); return l[0] || [...document.querySelectorAll('button')].filter(visible).filter(b => PROG.test(b.textContent.trim())).pop(); };
  const fuera = () => { const t = [...document.querySelectorAll('[class*=oast],[role=alert],[class*=otice]')].filter(visible).map(x => x.textContent.trim()).find(t => /only schedule|hasta \d+ (publicaciones|vídeos|videos)|no se (ha podido|pudo)|couldn.t|failed|error/i.test(t)); return t && t.slice(0, 160); };
  let pulsado = false; const apuntaPulsado = async () => { pulsado = true; await apunta('pulsado'); };
  document.addEventListener('click', x => { const b = x.target.closest && x.target.closest('button'); if (b && PROG.test(b.textContent.trim())) apuntaPulsado(); }, true);
  async function vigila(ms) { const r = await hasta(() => enLista() && pulsado ? 'ok' : pulsado && fuera(), ms, 300); if (r === 'ok') { await apunta('ok'); di('Programado para el ' + dia + '.', true); return true; } await apunta('no'); if (r) di('TikTok dice: ' + r, true); return false; }
  if (temprano(c)) return mano('Falta muy poco para esa hora.');
  /* cuándo publicar: Programar */
  di('Eligiendo el día y la hora…'); const radio = () => document.querySelector('input[name=postSchedule][value=schedule]') || [...document.querySelectorAll('input[type=radio]')].find(r => PROG.test((r.closest('label') || r.parentElement).textContent.trim()));
  const elegido = () => { const r = radio(); return r && r.checked; };
  const permiso = () => { for (const d of [...document.querySelectorAll('[role=dialog],[class*=odal]')].filter(visible)) if (/program|schedul/i.test(d.textContent)) { const b = conTexto(/^(permitir|allow)$/i, d); if (b) { di.nota('acepto que TikTok guarde el vídeo hasta la hora'); b.click(); return true; } } return false; };
  if (!await hasta(radio, 15e3)) return mano('No encuentro la opción de programar.');
  for (const f of [r => r.click(), r => (r.closest('label') || r.parentElement).click(), r => toca(r)]) { if (elegido()) break; const r = radio(); r.scrollIntoView({ block: 'center' }); f(r); await hasta(() => { permiso(); return elegido(); }, 2500, 200); }
  if (!elegido()) return mano('TikTok no me deja elegir Programar.');
  await espera(700); permiso();
  /* los dos huecos, día y hora: hay una versión nueva y otra vieja de la página */
  const zona = () => document.querySelector('.scheduled-picker') || document.body, nuevos = () => [...zona().querySelectorAll('.Picker__trigger')].filter(visible), viejos = () => [...zona().querySelectorAll('input.TUXTextInputCore-input,input[readonly]')].filter(visible);
  const lee = x => x ? x.value || (x.querySelector('.Picker__value') || x).textContent.trim() : '';
  const orden = /^en/i.test(document.documentElement.lang) ? 'mes' : 'dia', esDia = x => leeFecha(lee(x), orden), esHora = x => !esDia(x) && leeHora(lee(x)) >= 0;
  const huecos = () => [...nuevos(), ...viejos()], hDia = () => huecos().find(esDia), hHora = () => huecos().find(esHora);
  const cierra = async () => { const t = document.querySelector('.scheduled-title-container,h1,h2') || document.body; toca(t); await espera(300); };
  if (!await hasta(() => hDia() && hHora(), 8e3)) return mano('No encuentro el calendario.');
  const num = x => x.textContent.trim(), dosD = n => String(n).padStart(2, '0');
  const ponDia = async () => {
    if (mismoDia(esDia(hDia()), c)) return true; toca(hDia()); await hasta(() => document.querySelector('.DatePicker__panel,.calendar-wrapper'), 3e3, 100); await espera(300);
    for (let k = 0; k < 3; k++) {
      /* sin el mes a la vista no se elige nada: dos meses tienen los mismos números */
      const n = [...document.querySelectorAll('.DatePicker__day')].filter(visible).find(x => mismoDia(leeFecha(x.getAttribute('aria-label') || '', orden), c) && !x.disabled);
      const mt = document.querySelector('.calendar-wrapper .month-title'), v = mt && leeMes(mt.textContent) === c.m && [...document.querySelectorAll('.calendar-wrapper .day.valid')].filter(visible).find(x => num(x) === String(c.d));
      if (n || v) { toca(n || v); return !!await hasta(() => mismoDia(esDia(hDia()), c), 2500, 100); }
      const sig = [...document.querySelectorAll('.DatePicker__panel button[aria-label]')].find(b => /next month|mes siguiente|siguiente mes|próximo mes/i.test(b.getAttribute('aria-label'))) || [...document.querySelectorAll('.DatePicker__nav button')].pop() || [...document.querySelectorAll('.calendar-wrapper .arrow')].pop(); if (!sig) return false; toca(sig); await espera(600);
    }
    return false;
  };
  const ponHora = async () => {
    const va = () => leeHora(lee(hHora())) === c.h * 60; if (va()) return true; toca(hHora()); await espera(600);
    const cols = () => [...document.querySelectorAll('.TimePicker__column')].filter(visible), op = (i, t) => { const col = cols()[i], l = col ? [...col.querySelectorAll('button,[role=option],li')] : [...document.querySelectorAll(i ? '.tiktok-timepicker-right' : '.tiktok-timepicker-left')]; return (l.length ? l : col ? [...col.children] : []).find(x => num(x) === t); };
    for (const [i, t] of [[0, dosD(c.h)], [1, '00']]) { const x = await hasta(() => op(i, t), 2e3, 100); if (!x) return false; x.scrollIntoView({ block: 'center' }); await espera(200); toca(x); await espera(400); }
    await cierra(); return !!await hasta(va, 2e3, 100);
  };
  const bien = () => mismoDia(esDia(hDia()), c) && leeHora(lee(hHora())) === c.h * 60 && elegido();
  /* al cambiar el día TikTok puede mover la hora, y al revés: se repasa hasta que las dos estén bien a la vez */
  await conTurno(async () => { for (let k = 0; k < 3 && !bien(); k++) { const a = await ponDia(); await cierra(); const b = await ponHora(); di.nota('día ' + a + ' (' + lee(hDia()) + '), hora ' + b + ' (' + lee(hHora()) + ')'); await espera(400); } });
  if (!bien()) return mano('No he podido poner el día y la hora' + (c.fecha - Date.now() > 10 * 864e5 ? ' (algunas cuentas de TikTok sólo dejan 10 días)' : '') + '.');
  const z = [...zona().querySelectorAll('input,span,div')].map(x => x.value || (x.childElementCount ? '' : x.textContent)).find(t => /(GMT|UTC)\s*[+\-−]\s*\d/.test(t)); if (zonaMal(z, c)) return mano('TikTok usa otra zona horaria (' + z + ').');
  if (!okDesc) return mano('No he podido poner la descripción: pégala con Ctrl + V.');
  di('Esperando a que termine de subir…'); const listo = await hasta(() => { const b = boton(); return b && PROG.test(b.textContent.trim()) && !b.disabled && b.getAttribute('aria-disabled') !== 'true' && !/\b\d{1,2}(\.\d+)?\s?%/.test([...document.querySelectorAll('[class*=progress],[class*=info-progress]')].filter(visible).map(x => x.textContent).join(' ')) && b; }, 10 * 60e3, 500);
  if (!listo) return mano('TikTok no termina de preparar el vídeo.');
  await espera(800); if (!bien()) return mano('TikTok ha cambiado el día o la hora.');
  di('Programando para el ' + dia + '…'); await apuntaPulsado(); const b = boton(); b.scrollIntoView({ block: 'center' }); await espera(200); b.click();
  /* si TikTok aún está revisando el vídeo pregunta «¿Seguir?» con «Publicar ahora». Se cancela y se espera a que acabe, dos veces;
     si sigue preguntando se acepta, porque el dueño lo ha pedido, pero sólo ese aviso y sólo si el día y la hora siguen puestos */
  let veces = 0, otra = 0, limite = Date.now() + 25e3;
  let r = await hasta(() => {
    if (enLista() || fuera()) return true; if (Date.now() > limite) return 'nada';
    if (otra) { if (Date.now() < otra) return false; otra = 0; const p = boton(); if (!bien() || !p || !PROG.test(p.textContent.trim())) return true; di('Programando para el ' + dia + '…'); p.click(); return false; }
    for (const d of [...document.querySelectorAll('[role=dialog],[class*=odal]')].filter(visible)) {
      const s = conTexto(/^(programar|schedule)( de todos modos| de todas formas| igualmente| anyway)?$/i, d); if (s && s !== boton()) { s.click(); return false; }
      const a = conTexto(/^(publicar ahora|post now)$/i, d); if (!a || !/compro|revis|verific|analiz|check/i.test(d.textContent)) continue;
      const no = conTexto(/^(cancelar|cancel)$/i, d); if (veces < 2 && no) { veces++; di('TikTok está revisando el vídeo. Espero y sigo yo…'); no.click(); otra = Date.now() + 30e3; limite = otra + 25e3; return false; }
      if (!bien()) return false; if (veces < 5) { veces += 3; di.nota('acepto el aviso «' + d.textContent.trim().slice(0, 120) + '» con ' + lee(hDia()) + ' ' + lee(hHora())); limite = Date.now() + 25e3; a.click(); } return false;
    }
    return false;
  }, 150e3, 500); if (r === 'nada') r = null;
  if (!r) di('Si TikTok te pregunta algo, contéstalo y pulsa Programar.', true); return vigila(r ? 5e3 : 15 * 60e3);
}
