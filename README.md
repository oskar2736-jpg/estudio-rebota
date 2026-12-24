# Estudio Rebota

Crea vídeos satisfactorios verticales en el navegador y compártelos en Instagram o TikTok desde el menú del móvil.

Es una web estática, sin compilación: basta con servir esta carpeta por HTTPS (por ejemplo, con GitHub Pages).

Incluye [mp4-muxer](https://github.com/Vanilagy/mp4-muxer) (licencia MIT, en `js/mp4-muxer.js`).

El sonido se codifica en AAC con `js/aac/worker.js`, de [@mediabunny/aac-encoder](https://github.com/Vanilagy/mediabunny) 1.66.8 (MPL-2.0), que contiene [FFmpeg](https://ffmpeg.org) (LGPL-2.1). Se incluye sin modificar; las licencias están en `js/aac/`.
