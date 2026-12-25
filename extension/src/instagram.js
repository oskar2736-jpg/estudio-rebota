/* Publicación → meter el vídeo → formato vertical → Siguiente → portada → Siguiente → descripción. El botón de compartir no se toca nunca */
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
  await espera(500); let input = null;
  for (let k = 0; k < 3 && !input; k++) {
    quita(); await espera(200); const menu = !publi(); b = abrir(); if (b && !dialogo()) b.click(); let elegido = false;
    input = await hasta(() => { const s = sitio(); if (s && dialogo()) return s; if (menu && !elegido && !dialogo()) { const o = publi(); if (o && o !== b) { o.click(); elegido = true; } } return null; }, 6e3, 200) || sitio();
  }
  if (!input) return di('No se ha abierto la ventana de subir.' + AMANO + veo(), true);
  di('Poniendo el vídeo…'); mete(input, e.video); hecho();

  const dialogos = () => [...document.querySelectorAll('[role=dialog]')].filter(visible).reverse();
  const en = f => { for (const d of dialogos()) { const r = f(d); if (r) return r; } return null; };
  const sig = () => en(d => conTexto(/^(siguiente|next)$/i, d)), apagado = b => b.disabled || b.getAttribute('aria-disabled') === 'true';
  const caja = () => en(d => { const l = [...d.querySelectorAll('[contenteditable=true],textarea')].filter(visible); return l.find(x => /pie de|descripci|caption/i.test((x.getAttribute('aria-label') || '') + (x.getAttribute('aria-placeholder') || '') + (x.placeholder || ''))) || l.find(x => x.isContentEditable); });
  const aviso = () => { const d = dialogo(); if (d && /reel/i.test(d.textContent) && !sig()) { const o = conTexto(/^(aceptar|ok)$/i, d); if (o) o.click(); } };
  /* en qué paso está: cambia al avanzar */
  const paso = () => dialogos().map(d => (d.getAttribute('aria-label') || '') + '|' + [...d.querySelectorAll('h1,h2,[role=heading]')].map(h => h.textContent.trim()).join()).join('/');
  const PORT = /^(foto de portada|imagen de portada|portada|cover photo|cover)$/i;
  const tituloPort = () => en(d => [...d.querySelectorAll('span,div,h1,h2,h3,label')].find(x => x.childElementCount < 2 && PORT.test(x.textContent.trim()) && visible(x)));
  /* portada: se da una imagen del propio vídeo; si no hay dónde ponerla, se elige un fotograma de la tira */
  const portada = async () => {
    const t = tituloPort(); if (!t) return false;
    const i = en(d => [...d.querySelectorAll('input[type=file]')].find(x => /image/.test(x.accept || '') && !/video|mp4|quicktime/.test(x.accept)));
    if (i && e.portada) { const b = atob(e.portada), u = new Uint8Array(b.length); for (let j = 0; j < b.length; j++) u[j] = b.charCodeAt(j); mete(i, new File([u], 'portada.jpg', { type: 'image/jpeg' })); await espera(700); return true; }
    let z = t; for (let k = 0; k < 4 && z && !z.querySelector('img,canvas,video'); k++) z = z.parentElement;
    const m = z && [...z.querySelectorAll('img,canvas,video')].filter(visible); if (m && m.length) { toca(m[Math.floor(m.length * .4)]); await espera(500); }
    return true;
  };

  let vertical = false, recorte = false, port = false, igual = 0; const fin = Date.now() + 5 * 60e3;
  while (!caja() && Date.now() < fin) {
    if (!dialogos().length && !await hasta(() => dialogos().length, 5e3)) return di('Se ha cerrado la ventana de subir. Vuelve a pulsar Instagram en Estudio Rebota.', true);
    aviso(); const s = sig(); if (!s) { di('Instagram está preparando el vídeo…'); await espera(200); continue; }
    // recorte vertical: por defecto Instagram lo deja cuadrado y se comería la frase
    if (!recorte) {
      recorte = true; const rec = await hasta(() => tituloPort() || en(d => conIcono(/recort|crop/i, d)), 2500, 150);
      if (rec && !tituloPort()) { rec.click(); const f = await hasta(() => en(d => conTexto(/^9:16$/, d)), 2500, 100); if (f) { f.click(); vertical = true; await espera(300); } }
    }
    if (!port && tituloPort()) { di('Eligiendo la portada…'); port = await portada(); }
    const b = sig(); if (!b || apagado(b)) { await espera(200); continue; }
    di('Pasando a la descripción…'); const antes = paso(); if (igual % 2) toca(b); else b.click();
    igual = await hasta(() => caja() || !b.isConnected || paso() !== antes, 2500, 100) ? 0 : igual + 1; await espera(250);
  }
  const forma = vertical ? '' : ' Comprueba que el recorte sea vertical (9:16).';
  if (!caja()) return di('No he podido llegar a la descripción. Pulsa Siguiente y pégala con Ctrl + V.' + forma + ' Paso: ' + paso().slice(0, 80) + '.', true);
  di('Escribiendo la descripción…'); await espera(300); const ok = await escribeConTurno(async () => { let ok = false; for (let k = 0; k < 3 && !ok; k++) { const c = await hasta(caja, 3e3); if (c) ok = await escribe(c, e.texto); } return ok; });
  di((ok ? 'Todo listo. Revísalo y pulsa Compartir.' : 'El vídeo está puesto. Pega la descripción con Ctrl + V y pulsa Compartir.') + forma, true);
})();
