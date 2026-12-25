/* Crear → meter el vídeo → formato vertical → Siguiente → descripción. El botón de compartir no se toca nunca */
(async () => {
  const e = await recoge('Instagram'); if (!e) return; const di = cartel(e.video, e.texto), AMANO = ' Hazlo a mano: Crear (+), y arrastra el vídeo.';
  const dialogo = () => [...document.querySelectorAll('[role=dialog]')].filter(visible).pop();
  const sitio = todo => { const v = i => /video|mp4|quicktime/.test(i.accept || ''); const d = dialogo(); return (d && [...d.querySelectorAll('input[type=file]')].find(v)) || (todo && [...document.querySelectorAll('input[type=file]')].find(v)) || null; };
  const crear = () => conIcono(/^(nueva publicación|nueva entrada|crear|new post|create)$/i) || conTexto(/^(crear|create)$/i);
  const entrar = () => document.querySelector('input[name=password],input[type=password]');

  di('Abriendo la ventana de subir…'); let b = await hasta(() => crear() || entrar(), 25e3);
  if (b && b.matches('input')) { di('Inicia sesión en Instagram y sigo yo.'); b = await hasta(crear, 15 * 60e3, 700); }
  if (!b) return di('No encuentro el botón Crear.' + AMANO, true);
  let input = null; for (let k = 0; k < 3 && !input; k++) {
    b = crear(); if (b) b.click();
    input = await hasta(() => { const s = sitio(k > 0); if (s) return s; const o = !dialogo() && conTexto(/^(publicación|post)$/i); if (o && o !== b) o.click(); return null; }, 5e3, 700);
  }
  if (!input) return di('No se ha abierto la ventana de subir.' + AMANO, true);
  di('Poniendo el vídeo…'); mete(input, e.video); hecho();

  const boton = re => { const d = dialogo(); return d && conTexto(re, d); }, sig = () => boton(/^(siguiente|next)$/i), caja = () => { const d = dialogo(); return d && [...d.querySelectorAll('[contenteditable=true]')].find(visible); };
  const aviso = () => { const d = dialogo(); if (d && /reel/i.test(d.textContent) && !sig()) { const o = conTexto(/^(aceptar|ok)$/i, d); if (o) o.click(); } };
  if (!await hasta(() => { aviso(); return sig() || caja(); }, 90e3, 500)) return di('Instagram no ha cogido el vídeo.' + AMANO, true);

  // recorte vertical: por defecto Instagram lo deja cuadrado y se comería la frase
  let vertical = false; const rec = await hasta(() => { const d = dialogo(); return d && conIcono(/recort|crop/i, d); }, 4e3);
  if (rec) { rec.click(); const f = await hasta(() => { const d = dialogo(); return d && conTexto(/^9:16$/, d); }, 3e3); if (f) { f.click(); vertical = true; await espera(500); } }
  for (let k = 0; k < 4 && !caja(); k++) { aviso(); const s = sig(); if (s) s.click(); await hasta(caja, 3500); }
  const forma = vertical ? '' : ' Comprueba que el recorte sea vertical (9:16).', c = caja();
  if (!c) return di('El vídeo ya está puesto. Pulsa Siguiente hasta la descripción y pégala con Ctrl + V.' + forma, true);
  const ok = await escribe(c, e.texto); di((ok ? 'Todo listo. Revísalo y pulsa Compartir.' : 'El vídeo está puesto. Pega la descripción con Ctrl + V y pulsa Compartir.') + forma, true);
})();
