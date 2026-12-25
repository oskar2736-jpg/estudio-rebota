/* meter el vídeo → descripción. El botón de publicar no se toca nunca */
(async () => {
  const e = await recoge('TikTok'); if (!e) return; const di = cartel(e.video, e.texto);
  const sitio = () => location.pathname.includes('upload') && [...document.querySelectorAll('input[type=file]')].find(i => /video|mp4/.test(i.accept || ''));
  di('Buscando la ventana de subir…'); let input = await hasta(sitio, 20e3);
  if (!input) { di('Si TikTok te pide iniciar sesión, hazlo y sigo yo.'); input = await hasta(sitio, 15 * 60e3, 700); }
  if (!input) return di('No encuentro dónde subirlo. Guarda el vídeo y arrástralo a mano.', true);
  await espera(800); input = sitio() || input; di('Poniendo el vídeo…'); mete(input, e.video); hecho();
  const caja = () => [...document.querySelectorAll('[contenteditable=true]')].find(visible), c = await hasta(caja, 90e3, 500);
  if (!c) return di('Si no ves el vídeo, guárdalo y arrástralo a mano. La descripción se pega con Ctrl + V.', true);
  await espera(1500); const ok = await escribeConTurno(async () => await escribe(caja() || c, e.texto) || await escribe(caja() || c, e.texto));      // TikTok pone antes el nombre del archivo
  di(ok ? 'Todo listo. Revísalo y pulsa Publicar.' : 'El vídeo está puesto. Cambia la descripción pegándola con Ctrl + V y pulsa Publicar.', true);
})();
