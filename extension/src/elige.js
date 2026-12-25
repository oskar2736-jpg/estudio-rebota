/* Corre dentro de Meta Business Suite. Su botón «Añadir vídeo» crea un selector de archivos suelto, fuera de la página. Mientras la extensión lo pide,
   en vez de abrirse la ventana de archivos, ese selector se deja en la página para que la extensión ponga el vídeo. El resto del tiempo no cambia nada. */
(() => {
  let on = false; const P = HTMLInputElement.prototype;
  const guarda = i => { for (const x of document.querySelectorAll('[data-rebota-video]')) delete x.dataset.rebotaVideo; if (!i.isConnected) { i.style.display = 'none'; document.body.append(i); } i.dataset.rebotaVideo = 1; };
  for (const k of ['click', 'showPicker']) { const o = P[k]; if (o) P[k] = function () { if (on && this.type === 'file') return guarda(this); return o.apply(this, arguments); }; }
  document.addEventListener('rebota-elige', () => { on = true; }); document.addEventListener('rebota-elegido', () => { on = false; });
})();
