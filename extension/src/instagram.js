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
  /* «los vídeos ahora se comparten como reels»: sale en una ventanita encima y, hasta que se acepta, Siguiente no responde */
  const aviso = () => { for (const d of dialogos()) { if (d.querySelector('[role=dialog]') || conTexto(/^(siguiente|next|compartir|share)$/i, d)) continue; const o = conTexto(/^(aceptar|ok|entendido|got it)$/i, d); if (o) { di.nota('acepto el aviso'); toca(o); return true; } } return false; };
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

  const botones = () => [...new Set(dialogos().flatMap(d => [...d.querySelectorAll('button,[role=button]')].filter(visible).map(b => (b.textContent.trim() || b.querySelector('[aria-label]')?.getAttribute('aria-label') || b.getAttribute('aria-label') || '').slice(0, 24) + (apagado(b) ? '(apagado)' : ''))))].filter(Boolean).slice(0, 12).join(', ');
  /* Instagram se para si su ventana no está delante: se pone delante para cada paso, sin insistir sin fin por si la persona está en otra cosa */
  let focos = 0, ultFoco = 0; const delante = async () => { if (document.hasFocus() || focos > 25 || Date.now() - ultFoco < 1500) return; ultFoco = Date.now(); focos++; await conTurno(() => espera(400), 300); };
  const pulsa = [toca, b => b.click(), b => { b.focus(); for (const t of ['keydown', 'keyup']) b.dispatchEvent(new KeyboardEvent(t, { key: 'Enter', code: 'Enter', keyCode: 13, which: 13, bubbles: true, cancelable: true })); }];
  /* sonido: si hay un interruptor de sonido apagado o un altavoz tachado, se enciende antes de seguir; si no, se publicaría mudo */
  const SON = /sonido|audio|sound/i, MUDO = /silenciad|desactivad|muted|(^|\s)activar (el )?(sonido|audio)|turn on (sound|audio)|(sound|audio) (is )?off|unmute/i, tocados = new Set();
  const sonido = async () => {
    const l = new Set(), nom = (x, k) => (x.getAttribute('aria-label') || '') + ' ' + (k ? x.textContent.trim() : ''); let faltan = [];
    for (const d of dialogos()) {
      for (const x of d.querySelectorAll('[role=switch],[role=checkbox],input[type=checkbox]')) {
        let z = x, t = nom(x, 1); for (let k = 0; k < 4 && !SON.test(t) && z.parentElement && z !== d; k++) { z = z.parentElement; if (z.querySelectorAll('[role=switch],[role=checkbox],input[type=checkbox]').length > 1 || z.textContent.length > 160) break; t = z.textContent.trim(); }
        if (!SON.test(t)) continue; const si = x.matches('input') ? x.checked : x.getAttribute('aria-checked') === 'true'; l.add('interruptor «' + t.slice(0, 50) + '» ' + (si ? 'sí' : 'no')); if (!si && !apagado(x)) faltan.push(x);
      }
      for (const x of d.querySelectorAll('svg[aria-label],button[aria-label],[role=button][aria-label]')) { const t = nom(x); if (SON.test(t) || /unmute|silenci/i.test(t)) { l.add('altavoz «' + t.trim().slice(0, 50) + '»'); if (MUDO.test(t) && visible(x)) faltan.push(pulsable(x)); } }
      for (const x of d.querySelectorAll('span,div')) if (!x.childElementCount && SON.test(x.textContent) && x.textContent.length < 90) l.add('texto «' + x.textContent.trim() + '»');
    }
    for (const x of new Set(faltan)) if (!tocados.has(x)) { tocados.add(x); di('Activando el sonido…'); x.click(); await espera(300); }
    di.nota('sonido: ' + ([...l].slice(0, 8).join('; ') || 'nada que tocar'));
  };
  let sonPaso = null, vertical = false, recorte = false, port = false, igual = 0, visto = ''; const fin = Date.now() + 10 * 60e3;
  while (!caja() && Date.now() < fin) {
    if (!dialogos().length && !await hasta(() => dialogos().length, 5e3)) return di('Se ha cerrado la ventana de subir. Vuelve a pulsar Instagram en Estudio Rebota.', true);
    if (aviso()) { await espera(300); continue; }
    if (paso() !== visto) { visto = paso(); di.nota('paso ' + visto + ' · ' + botones()); }
    const s = sig(); if (!s) { di('Instagram está preparando el vídeo…'); await delante(); await espera(200); continue; }
    // recorte vertical: por defecto Instagram lo deja cuadrado y se comería la frase
    if (!recorte) {
      const rec = await hasta(() => tituloPort() || en(d => conIcono(/recort|crop/i, d)), 2500, 150); if (aviso()) { await espera(300); continue; } recorte = true;
      if (rec && !tituloPort()) { const nueve = () => en(d => conTexto(/^9:16$/, d)); toca(rec); let f = await hasta(nueve, 1500, 100); if (!f) { rec.click(); f = await hasta(nueve, 1500, 100); } if (f) { toca(f); vertical = true; await espera(300); } di.nota('recorte ' + (vertical ? 'hecho' : 'no')); }
    }
    if (!port && tituloPort()) { di('Eligiendo la portada…'); port = await portada(); }
    if (sonPaso !== paso()) { sonPaso = paso(); await espera(250); await sonido(); }
    const b = sig(); if (!b || apagado(b)) { di.nota('Siguiente apagado'); await delante(); await espera(200); continue; }
    if (igual < 3) di('Pasando a la descripción…'); else { di('Instagram no responde. Pulsa tú Siguiente y yo pongo la descripción.', true); di.nota('botones ' + botones()); }
    const antes = paso(), ido = () => caja() || !b.isConnected || paso() !== antes || !sig();
    const ok = await conTurno(async () => { if (aviso()) return true; const c = sig(); if (!c) return true; pulsa[igual % 3](c); return hasta(ido, 2500, 80); }, 6e3)
      || await hasta(() => aviso() || ido(), igual < 3 ? 8e3 : 12e3, 100);      // sin prisa: volver a pulsar puede hacer que Instagram empiece de nuevo
    if (!ok) di.nota('pulsado: ' + b.outerHTML.replace(/class="[^"]*"/g, '').slice(0, 160) + ' · en ' + (b.parentElement ? b.parentElement.tagName + ' ' + (b.parentElement.getAttribute('role') || '') : ''));
    di.nota(ok ? 'Siguiente responde' : 'Siguiente no responde (' + igual + ')'); igual = ok ? 0 : igual + 1; if (ok) sonPaso = null; await espera(200);
  }
  const forma = vertical ? '' : ' Comprueba que el recorte sea vertical (9:16).';
  if (!caja()) return di('No he podido llegar a la descripción. Pulsa Siguiente y pégala con Ctrl + V.' + forma + ' Paso: ' + paso().slice(0, 80) + '.', true);
  di('Escribiendo la descripción…'); await espera(300); const ok = await conTurno(async () => { let ok = false; for (let k = 0; k < 3 && !ok; k++) { const c = await hasta(caja, 3e3); if (c) ok = await escribe(c, e.texto); } return ok; });
  di((ok ? 'Todo listo. Revísalo y pulsa Compartir.' : 'El vídeo está puesto. Pega la descripción con Ctrl + V y pulsa Compartir.') + forma, true);
})();
