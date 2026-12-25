/* Publicación → meter el vídeo → formato vertical → Siguiente → descripción. El botón de compartir no se toca nunca */
(async () => {
  const e = await recoge('Instagram'); if (!e) return; const di = cartel(e.video, e.texto), AMANO = ' Hazlo a mano: pulsa Publicación y arrastra el vídeo.';
  const dialogo = () => [...document.querySelectorAll('[role=dialog]')].filter(visible).pop();
  const sitio = () => { const l = [...((dialogo() || document).querySelectorAll('input[type=file]'))]; return l.find(i => /video|mp4|quicktime/.test(i.accept || '')) || (dialogo() && l.find(i => !i.accept)) || null; };
  /* diciembre de 2026: el menú lateral trae «Publicación», que abre la ventana directamente. Antes era «Crear», con un menú donde se elegía «Publicación» */
  const PUB = /^(publicación|post)$/i, fuera = b => b && !b.closest('article,form,[role=dialog]') ? b : null;
  const publi = () => fuera(conIcono(PUB)) || fuera(conTexto(PUB)), crear = () => fuera(conIcono(/^(nueva publicación|nueva entrada|crear|new post|create)$/i)) || fuera(conTexto(/^(crear|create)$/i));
  const abrir = () => publi() || crear(), entrar = () => document.querySelector('input[type=password]');
  /* avisos que tapan la página, como el de activar las notificaciones */
  const quita = () => { const d = dialogo(); if (d && !d.querySelector('input[type=file]')) { const n = conTexto(/^(ahora no|not now)$/i, d); if (n) n.click(); } };
  const veo = () => { const l = new Set([...document.querySelectorAll('a svg[aria-label],[role=button] svg[aria-label],[role=link] svg[aria-label]')].map(e => e.getAttribute('aria-label').trim())); return l.size ? ' Botones que veo: ' + [...l].slice(0, 14).join(', ') + '.' : ''; };

  di('Abriendo la ventana de subir…'); let b = await hasta(() => { quita(); return abrir() || entrar(); }, 25e3);
  if (b && b.matches('input')) { di('Inicia sesión en Instagram y sigo yo.'); b = await hasta(() => { quita(); return abrir(); }, 15 * 60e3, 700); }
  if (!b) return di('No encuentro el botón Publicación.' + AMANO + veo(), true);
  await espera(1000); let input = null;
  for (let k = 0; k < 3 && !input; k++) {
    quita(); await espera(300); const menu = !publi(); b = abrir(); if (b && !dialogo()) b.click(); let elegido = false;
    input = await hasta(() => { const s = sitio(); if (s && dialogo()) return s; if (menu && !elegido && !dialogo()) { const o = publi(); if (o && o !== b) { o.click(); elegido = true; } } return null; }, 6e3, 500) || sitio();
  }
  if (!input) return di('No se ha abierto la ventana de subir.' + AMANO + veo(), true);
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
