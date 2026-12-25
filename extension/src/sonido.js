/* Corre dentro de la página de Instagram. Instagram pregunta una sola vez «¿este vídeo tiene sonido?» mirando cuántos datos de audio lleva leídos Chrome, y si pregunta
   demasiado pronto la respuesta es cero y lo publica mudo. Aquí se le contesta que sí, sólo cuando la extensión ha comprobado que el archivo suena y sólo para vídeos
   del propio ordenador (blob:). Hasta que la extensión lo pide no cambia nada. */
document.addEventListener('rebota-suena', () => {
  if ('mozHasAudio' in HTMLMediaElement.prototype) return; let n = 0;
  Object.defineProperty(HTMLMediaElement.prototype, 'mozHasAudio', { configurable: true, get() {
    const mio = /^blob:/.test(this.currentSrc || this.src || '');
    if (n++ < 6) document.dispatchEvent(new CustomEvent('rebota-pregunta', { detail: 'Instagram pregunta por el sonido: ' + (mio ? 'sí' : 'no es el vídeo subido') + ' (leídos ' + this.webkitAudioDecodedByteCount + ', estado ' + this.readyState + ')' }));
    return mio ? true : undefined;
  } });
});
