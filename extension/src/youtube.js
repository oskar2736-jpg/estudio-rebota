/* meter el vídeo → título y descripción → público infantil sí o no → Siguiente hasta Visibilidad → Público. El botón de publicar no se toca nunca.
   YouTube convierte solo en Short los vídeos verticales de hasta 3 minutos */
(async () => {
  const e = await recoge('YouTube'); if (!e) return;
  /* título: la primera línea, sin hashtags ni los signos que YouTube no admite, y con 100 caracteres como mucho */
  const lineas = e.texto.split('\n'), limpia = s => s.replace(/#[^\s#]+/g, '').replace(/[<>]/g, '').replace(/\s+/g, ' ').trim(), t0 = limpia(lineas.find(l => limpia(l)) || '') || 'So satisfying 😌';
  const titulo = t0.length > 100 ? t0.slice(0, 98).replace(/\s+\S*$/, '') + '…' : t0; let desc = e.texto.replace(/[<>]/g, '').replace(/#fyp\b/i, '#shorts'); if (!/#shorts\b/i.test(desc)) desc = desc.trimEnd() + (/#[^\s#]+$/.test(desc.trimEnd()) ? ' ' : '\n\n') + '#shorts';
  const di = cartel(e.video, titulo + '\n\n' + desc);
  /* busca también dentro de los componentes de YouTube */
  const todos = (sel, raiz = document) => { const l = [...raiz.querySelectorAll(sel)]; for (const x of raiz.querySelectorAll('*')) if (x.shadowRoot) l.push(...todos(sel, x.shadowRoot)); return l; };
  const uno = (...sels) => { for (const s of sels) { const x = document.querySelector(s); if (visible(x)) return x; } for (const s of sels) { const x = todos(s.split(' ').pop()).find(x => visible(x) && s.split(' ').slice(0, -1).every(p => sube(x, p))); if (x) return x; } return null; };
  const sube = (x, p) => { for (; x; x = x.getRootNode().host) { if (x.closest(p)) return true; } return false; };
  const boton = x => x && (x.matches('button') ? x : x.querySelector('button') || (x.shadowRoot && x.shadowRoot.querySelector('button')) || x);
  const apagado = x => [x, boton(x)].some(b => b.disabled || b.hasAttribute('disabled') || b.getAttribute('aria-disabled') === 'true');
  const sitio = () => { const l = todos('input[type=file]'); return l.find(i => sube(i, 'ytcp-uploads-file-picker,ytcp-uploads-dialog') && !/^image/.test(i.accept || '')) || l.find(i => i.name === 'Filedata') || null; };
  const crear = () => uno('#upload-icon', '#create-icon', '[aria-label="Subir vídeos"]', '[aria-label="Upload videos"]', '[aria-label="Crear"]', '[aria-label="Create"]'), subir = () => uno('[test-id=upload]', '#text-item-0');

  di('Abriendo la ventana de subir…'); let input = await hasta(sitio, 9e3);
  for (let k = 0; k < 3 && !input; k++) { const c = crear(); if (c) { boton(c).click(); input = await hasta(() => { const s = sitio(); if (s) return s; const o = subir(); if (o) o.click(); return null; }, 5e3, 500); } else input = await hasta(sitio, 5e3); }
  if (!input) { di('Si YouTube te pide iniciar sesión, crear el canal o aceptar algo, hazlo y sigo yo.', true); let v = 0; input = await hasta(() => { const s = sitio(); if (!s && v++ % 8 === 7) { const o = subir(), c = crear(); if (o) o.click(); else if (c) boton(c).click(); } return s; }, 15 * 60e3, 700); }
  if (!input) return di('No encuentro dónde subirlo. Guarda el vídeo y arrástralo a mano.', true);
  await espera(600); input = sitio() || input; di('Poniendo el vídeo…'); mete(input, e.video); hecho();

  const dlg = () => document.querySelector('ytcp-uploads-dialog') || todos('ytcp-uploads-dialog')[0];
  const cTit = () => uno('#title-textarea #textbox', 'ytcp-video-title #textbox'), cDes = () => uno('#description-textarea #textbox', 'ytcp-video-description #textbox');
  const fallo = () => { const x = uno('ytcp-uploads-dialog .error-short', 'ytcp-uploads-dialog #error-message'); return x && x.textContent.trim(); };
  const t = await hasta(() => cTit() || fallo(), 120e3, 300);
  if (!t || typeof t === 'string') return di((t ? 'YouTube dice: ' + t.slice(0, 160) : 'YouTube no ha abierto los detalles del vídeo.') + ' Prueba a subirlo a mano.', true);
  /* YouTube pone antes el nombre del archivo como título */
  await hasta(() => cTit() && cTit().textContent.trim(), 4e3, 150); await espera(700); di('Escribiendo el título y la descripción…');
  /* línea a línea: escrito de golpe, Chrome se come los saltos */
  const lin = s => s.replace(/[\u200b\ufeff]/g, '').split('\n').map(l => l.replace(/\s+/g, ' ').trim()).filter(Boolean).join('\n');
  const teclea = async (c, texto) => {
    const esta = () => lin(c.innerText || '') === lin(texto); if (esta()) return true;
    c.focus(); const s = getSelection(), g = document.createRange(); g.selectNodeContents(c); s.removeAllRanges(); s.addRange(g); await espera(120); document.execCommand('delete');
    texto.split('\n').forEach((l, i) => { if (i) document.execCommand('insertLineBreak'); if (l) document.execCommand('insertText', false, l); });
    await espera(500); return esta();
  };
  const pon = async (f, texto) => { for (let k = 0; k < 3; k++) { const c = await hasta(f, 5e3, 150); if (c && await teclea(c, texto)) { await espera(400); const d = f(); if (d && await teclea(d, texto)) { d.blur(); return true; } } } return false; };
  const okT = await conTurno(() => pon(cTit, titulo)), okD = await conTurno(() => pon(cDes, desc)); di.nota('título ' + (okT ? 'sí' : 'no') + ', descripción ' + (okD ? 'sí' : 'no'));

  /* ¿es para niños? YouTube obliga a declararlo y es la persona quien responde: se le pregunta la primera vez y se recuerda en este navegador */
  const N = ['VIDEO_MADE_FOR_KIDS_NOT_MFK', 'VIDEO_MADE_FOR_KIDS_MFK'], radio = n => uno('[name="' + n + '"]') || todos('[name="' + n + '"]')[0] || null, puesto = x => !!x && (x.getAttribute('aria-checked') === 'true' || x.checked === true);
  const cual = () => N.find(n => puesto(radio(n))), leeN = () => { try { return localStorage.getItem('rebota-ninos'); } catch (x) { return null; } };
  const marca = async (n) => { for (const f of [x => x.click(), toca, x => { const l = x.querySelector('#radioContainer,#radioLabel'); if (l) l.click(); }]) { const x = radio(n); if (!x) return false; if (puesto(x)) return true; x.scrollIntoView({ block: 'center' }); f(x); if (await hasta(() => puesto(radio(n)), 1500, 80)) return true; } return false; };
  let ninos = ''; await hasta(() => radio(N[0]), 6e3, 200);
  if (radio(N[0])) {
    if (!cual() && N.includes(leeN())) await marca(leeN());
    if (!cual()) { radio(N[0]).scrollIntoView({ block: 'center' }); di('Marca tú si el vídeo es para niños o no. YouTube lo exige. Lo recordaré para los próximos y sigo yo.'); await hasta(cual, 15 * 60e3, 300); if (cual()) try { localStorage.setItem('rebota-ninos', cual()); } catch (x) { } }
    ninos = cual() === N[0] ? 'No es para niños' : cual() ? 'Es para niños' : ''; di.nota('público: ' + (ninos || 'sin marcar'));
  }

  const vis = () => uno('[name=PUBLIC]'), sig = () => uno('ytcp-uploads-dialog #next-button', '#next-button');
  const paso = () => { const d = dlg(); if (!d) return ''; const a = todos('[aria-selected=true],[aria-current=step],[active]', d).map(x => x.id || x.getAttribute('test-id') || '').filter(Boolean).join(); return a + '|' + todos('ytcp-uploads-details,ytcp-uploads-video-elements,ytcp-uploads-checks,ytcp-uploads-review,ytcp-video-metadata-editor,ytpp-self-certification-questionnaire,h1,[role=heading]', d).filter(visible).map(x => /^h1$/i.test(x.tagName) || x.getAttribute('role') === 'heading' ? x.textContent.trim().slice(0, 30) : x.tagName.toLowerCase()).join(); };
  const pulsa = [x => boton(x).click(), x => toca(boton(x)), x => x.click()]; let falla = 0, quieto = 0; const fin = Date.now() + 15 * 60e3;
  while (!vis() && Date.now() < fin) {
    if (!dlg() || !visible(dlg()) && !sig()) { if (!await hasta(() => vis() || sig(), 5e3)) return di('Se ha cerrado la ventana de subir. El vídeo puede haberse quedado como borrador en YouTube Studio.', true); }
    const b = sig(); if (!b || apagado(b)) { if (++quieto === 25) { di(fallo() || 'YouTube pide algo más en esta pantalla. Complétalo y sigo yo.', true); di.nota('paso ' + paso()); } await espera(300); continue; }
    quieto = 0; if (falla < 3) di('Pasando las pantallas…'); else di('YouTube no responde. Pulsa tú Siguiente y sigo yo.', true);
    const antes = paso(); di.nota('paso ' + antes); pulsa[falla % 3](b); const ok = await hasta(() => vis() || paso() !== antes, falla < 3 ? 4e3 : 12e3, 100); if (!ok) di.nota('Siguiente no responde (' + falla + ') ' + b.outerHTML.replace(/class="[^"]*"/g, '').slice(0, 160)); falla = ok ? 0 : falla + 1; await espera(350);
  }
  if (!vis()) return di('No he podido llegar a Visibilidad. Pulsa Siguiente hasta el final y publícalo.', true);
  await espera(300); const pub = await marca('PUBLIC'); di.nota('visibilidad pública ' + (pub ? 'sí' : 'no'));
  const mal = [okT ? '' : 'Revisa el título.', okD ? '' : 'Revisa la descripción.', pub ? '' : 'Elige Público.'].filter(Boolean).join(' ');
  di((mal ? 'Casi listo. ' + mal + ' Después, pulsa Publicar.' : 'Todo listo. Revísalo y pulsa Publicar, o elige Programar.') + (ninos ? ' Marcado: «' + ninos + '».' : '') + ' No cierres la ventana hasta que termine de subir.', true);
})();
