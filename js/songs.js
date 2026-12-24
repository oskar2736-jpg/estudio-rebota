/* songs.js: piezas de dominio público (compositores fallecidos hace más de un siglo o melodías populares). Aquí sólo están las notas
   escritas a mano, no hay ninguna grabación: el piano lo genera sound.js.
   Cada pieza: nombre, segundos por unidad, tónica (0 = do), 1 si es menor, 1 si entra en el sorteo, y las notas.
   'e5/2' es mi de la octava 5 durante 2 unidades; sin barra, dura lo mismo que la anterior. */
'use strict';
const PRELUDIO = ['c4 e4 g4 c5 e5', 'c4 d4 a4 d5 f5', 'b3 d4 g4 d5 f5', 'c4 e4 g4 c5 e5', 'c4 e4 a4 e5 a5', 'c4 d4 f#4 a4 d5', 'b3 d4 g4 d5 g5', 'b3 c4 e4 g4 c5', 'a3 c4 e4 g4 c5', 'd3 a3 d4 f#4 c5', 'g3 b3 d4 g4 b4', 'g3 bb3 e4 g4 c#5', 'f3 a3 d4 a4 d5', 'f3 ab3 d4 f4 b4', 'e3 g3 c4 g4 c5', 'e3 f3 a3 c4 f4', 'd3 f3 a3 c4 f4', 'g2 d3 g3 b3 f4', 'c3 e3 g3 c4 e4']
  .map(b => { const [a, c, e, f, g] = b.split(' '), m = [a, c, e, f, g, e, f, g].join(' '); return m + ' ' + m; }).join(' ');
const dos = s => s.split('|').map(b => b + ' ' + b).join(' ');      // cada compás, dos veces
const SONGS = [
  ['Himno de la alegría · Beethoven', .2, 0, 0, 1, 'e5/2 e5 f5 g5 g5 f5 e5 d5 c5 c5 d5 e5 e5/3 d5/1 d5/4 e5/2 e5 f5 g5 g5 f5 e5 d5 c5 c5 d5 e5 d5/3 c5/1 c5/4 d5/2 d5 e5 c5 d5 e5/1 f5 e5/2 c5 d5 e5/1 f5 e5/2 d5 c5 d5 g4 e5 e5 f5 g5 g5 f5 e5 d5 c5 c5 d5 e5 d5/3 c5/1 c5/4'],
  ['Para Elisa · Beethoven', .17, 9, 1, 1, 'e5/1 d#5 e5 d#5 e5 b4 d5 c5 a4/3 c4/1 e4 a4 b4/3 e4/1 g#4 b4 c5/3 e4/1 e5 d#5 e5 d#5 e5 b4 d5 c5 a4/3 c4/1 e4 a4 b4/3 e4/1 c5 b4 a4/3 b4/1 c5 d5 e5/3 g4/1 f5 e5 d5/3 f4/1 e5 d5 c5/3 e4/1 d5 c5 b4/3'],
  ['En la gruta del rey de la montaña · Grieg', .17, 11, 1, 1, 'b3/1 c#4 d4 e4 f#4 d4 f#4/2 f4/1 c#4 f4/2 e4/1 c4 e4/2 b3/1 c#4 d4 e4 f#4 d4 f#4 b4 a4 f#4 d4 f#4 a4/4 f#4/1 g#4 a#4 b4 c#5 a#4 c#5/2 d5/1 a#4 d5/2 c#5/1 a#4 c#5/2 f#4/1 g#4 a#4 b4 c#5 a#4 c#5/2 d5/1 a#4 d5/2 c#5/4'],
  ['Marcha turca · Mozart', .14, 9, 1, 1, 'b4/1 a4 g#4 a4 c5/4 d5/1 c5 b4 c5 e5/4 f5/1 e5 d#5 e5 b5 a5 g#5 a5 b5 a5 g#5 a5 c6/4 a5/2 c6 b5 a5 g5 a5 b5 a5 g5 a5 b5 a5 g5 f#5 e5/4'],
  ['Canon en re · Pachelbel', .17, 2, 0, 1, 'f#5/3 e5 d5 c#5 b4 a4 b4 c#5 d5 c#5 b4 a4 g4 f#4 g4 e4 a5/2 f#5/1 g5 a5/2 f#5/1 g5 a5 a4 b4 c#5 d5 e5 f#5 g5 f#5/2 d5/1 e5 f#5/2 f#4/1 g4 a4 b4 a4 g4 a4 f#4 g4 a4 g4/2 b4/1 a4 g4/2 f#4/1 e4 f#4 e4 d4 e4 f#4 g4 a4 b4'],
  ['La primavera · Vivaldi', .2, 4, 0, 1, 'e4/2 g#4 g#4 g#4 f#4/1 e4 b4/5 b4/1 a4 g#4/2 g#4 g#4 f#4/1 e4 b4/5 b4/1 a4 g#4/2 a4/1 b4 a4/2 g#4 f#4/4'],
  ['Pequeña serenata nocturna · Mozart', .2, 7, 0, 1, 'g4/3 d4/1 g4/3 d4/1 g4 d4 g4 b4 d5/4 c5/3 a4/1 c5/3 a4/1 c5 a4 f#4 a4 d4/4'],
  ['Can-can · Offenbach', .2, 0, 0, 1, 'c4/4 d4/1 f4 e4 d4 g4/2 g4 g4/1 a4 e4 f4 d4/2 d4 d4/1 f4 e4 d4 c4 c5 b4 a4 g4 f4 e4 d4'],
  ['Guillermo Tell · Rossini', .13, 0, 0, 1, 'g4/1 g4 g4/2 g4/1 g4 g4/2 g4/1 g4 c5/2 d5 e5 g4/1 g4 g4/2 g4/1 g4 c5/2 e5/1 e5 d5/2 b4 g4 g4/1 g4 g4/2 g4/1 g4 g4/2 g4/1 g4 c5/2 d5 e5 c5/1 e5 g5/4 f5/1 e5 d5 c5/2 e5 c5'],
  ['El lago de los cisnes · Chaikovski', .24, 11, 1, 1, 'f#5/4 b4/1 c#5 d5 e5 f#5/3 d5/1 f#5/3 d5/1 f#5/3 b4/1 d5 b4 g4 d5 b4/4 e5/1 d5 c#5'],
  ['Estrellita · popular', .22, 0, 0, 0, 'c4/2 c4 g4 g4 a4 a4 g4/4 f4/2 f4 e4 e4 d4 d4 c4/4 g4/2 g4 f4 f4 e4 e4 d4/4 g4/2 g4 f4 f4 e4 e4 d4/4 c4/2 c4 g4 g4 a4 a4 g4/4 f4/2 f4 e4 e4 d4 d4 c4/4'],
  ['Jingle Bells · Pierpont', .15, 0, 0, 0, 'e4/2 e4 e4/4 e4/2 e4 e4/4 e4/2 g4 c4/3 d4/1 e4/4 f4/2 f4 f4 f4 f4 e4 e4 e4 e4 d4 d4 e4 d4/4 g4 e4/2 e4 e4/4 e4/2 e4 e4/4 e4/2 g4 c4/3 d4/1 e4/4 f4/2 f4 f4 f4 f4 e4 e4 e4 g4 g4 f4 d4 c4/4'],
  ['Noche de paz · Gruber', .22, 0, 0, 0, 'g4/3 a4/1 g4/2 e4/4 g4/3 a4/1 g4/2 e4/4 d5 d5/2 b4/4 c5 c5/2 g4/4 a4 a4/2 c5/3 b4/1 a4/2 g4/3 a4/1 g4/2 e4/4 a4 a4/2 c5/3 b4/1 a4/2 g4/3 a4/1 g4/2 e4/4 d5 d5/2 f5/3 d5/1 b4/2 c5/4 e5 c5/2 g4 e4 g4/3 f4/1 d4/2 c4/4'],
  ['Claro de luna · Beethoven', .25, 1, 1, 1, 'g#3/1 c#4 e4 g#3 c#4 e4 g#3 c#4 e4 g#3 c#4 e4 g#3 c#4 e4 g#3 c#4 e4 g#3 c#4 e4 g#3 c#4 e4 a3 c#4 e4 a3 c#4 e4 a3 d4 f#4 a3 d4 f#4 g#3 c4 f#4 g#3 c#4 e4 g#3 c#4 d#4 f#3 c4 d#4 e3 g#3 c#4 g#3 c#4 e4 g#3 c#4 e4 g#3 c#4 e4'],
  ['Nocturno op. 9 n.º 2 · Chopin', .28, 3, 0, 1, 'bb4/1 g5/4 f5/1 g5 f5/3 eb5/2 bb4/1 g5/2 c5/1 c6/2 g5/1 bb5/3 ab5/2 g5/1 f5/3 g5/2 d5/1 eb5/3 c5 bb4/1 d6/2 c6/1 bb5 ab5 g5 ab5 c5 d5 eb5/3'],
  ['Gymnopédie n.º 1 · Satie', .36, 2, 0, 1, 'f#5/1 a5 g5 f#5 c#5 b4 c#5 d5 a4/3 f#4 f#5/1 a5 g5 f#5 c#5 b4 c#5 d5 a4/3 c#5 f#5 e4'],
  ['Preludio en do · Bach', .17, 0, 0, 1, PRELUDIO],
  ['Minueto en sol · Petzold', .2, 7, 0, 1, 'd5/2 g4/1 a4 b4 c5 d5/2 g4 g4 e5 c5/1 d5 e5 f#5 g5/2 g4 g4 c5 d5/1 c5 b4 a4 b4/2 c5/1 b4 a4 g4 f#4/2 g4/1 a4 b4 g4 a4/6 d5/2 g4/1 a4 b4 c5 d5/2 g4 g4 e5 c5/1 d5 e5 f#5 g5/2 g4 g4 c5 d5/1 c5 b4 a4 b4/2 c5/1 b4 a4 g4 a4/2 b4/1 a4 g4 f#4 g4/6'],
  ['Sonata fácil · Mozart', .14, 0, 0, 1, 'c5/4 e5/2 g5 b4/3 c5/1 d5 c5/4 a5 g5/2 c6 g5 f5 e5/4 a4/1 b4 c5 d5 e5 f5 g5 a5 g5 f5 e5 d5 c5 b4 a4 g4 a4 b4 c5 d5 e5 f5 g5 f5 e5 d5 c5 b4 a4 g4 f4 g4 a4 b4 c5 d5 e5 f5 e5 d5 c5 b4 a4 g4 f4 e4 f4 g4 a4 b4 c5 d5 e5 d5 c5 b4 a4 g4 f4 e4'],
  ['The Entertainer · Joplin', .15, 0, 0, 1, 'd5/1 d#5 e5 c6/2 e5/1 c6/2 e5/1 c6/4 c6/1 d6 d#6 e6 c6 d6 e6/2 b5/1 d6/2 c6/4 d5/1 d#5 e5 c6/2 e5/1 c6/2 e5/1 c6/4 a5/1 g5 f#5 a5 c6 e6/2 d6/1 c6 a5 d6/4'],
  ['Canción de cuna · Brahms', .24, 0, 0, 1, 'e4/1 e4 g4/3 e4/1 e4 g4/3 e4/1 g4 c5/2 b4 a4 a4 g4 d4/1 e4 f4/2 d4 d4/1 e4 f4/3 d4/1 f4 b4 a4 g4/2 b4 c5/4 c4/1 c4 c5/3 a4/1 f4 g4/3 e4/1 c4 f4/2 g4 a4 g4/4 c4/1 c4 c5/3 a4/1 f4 g4/3 e4/1 c4 f4/2 e4 d4 c4/4'],
  ['La mañana · Grieg', .24, 0, 0, 1, 'g5/1 e5 d5 c5 d5 e5 g5 e5 d5 c5 d5/.5 e5 d5 e5 g5/1 e5 g5 a5 e5 a5 g5 e5 d5 c5/3'],
  ['Quinta sinfonía · Beethoven', .16, 0, 1, 1, 'g4/1 g4 g4 eb4/4 f4/1 f4 f4 d4/4 g4/1 g4 g4 eb4 ab4 ab4 ab4 g4 eb5 eb5 eb5 c5/4 g4/1 g4 g4 d4 ab4 ab4 ab4 g4 f5 f5 f5 d5/4'],
  ['Badinerie · Bach', .14, 11, 1, 1, 'b5/2 d6/1 b5 f#5/2 b5/1 f#5 d5/2 f#5/1 d5 b4/4 f#4/1 b4 d5 b4 c#5 b4 c#5 b4 a#4 c#5 e5 c#5 d5/2 b4'],
  ['Tocata y fuga en re menor · Bach', .15, 2, 1, 1, 'a5/1 g5 a5/4 g5/1 f5 e5 d5 c#5/2 d5/4 a4/1 g4 a4/4 e4/2 f4 c#4 d4/4'],
  ['Jesús, alegría de los hombres · Bach', .2, 7, 0, 1, 'g4/1 a4 b4 d5 c5 c5 e5 d5 d5 g5 f#5 g5 d5 b4 g4 a4 b4 c5 d5 e5 d5 c5 b4 a4 b4 g4 f#4 g4 a4 d4 f#4 a4 c5 b4 a4 b4 g4 a4 b4 d5 c5 c5 e5 d5 d5 g5 f#5 g5 d5 b4 g4 a4 b4 e4 d5 c5 b4 a4 g4 d4 g4 f#4 g4/3'],
  ['Suite para chelo n.º 1 · Bach', .17, 7, 0, 1, dos('g3 d4 b4 a4 b4 d4 b4 d4|g3 e4 c5 b4 c5 e4 c5 e4|g3 f#4 c5 b4 c5 f#4 c5 f#4|g3 g4 b4 a4 b4 g4 b4 g4')],
  ['Preludio en do menor · Bach', .14, 0, 1, 1, dos('c5 eb4 d4 eb4 c4 eb4 d4 eb4|ab4 f4 e4 f4 c4 f4 e4 f4|b4 f4 eb4 f4 d4 f4 eb4 f4|c5 g4 f4 g4 eb4 g4 f4 g4|eb5 ab4 g4 ab4 eb4 ab4 g4 ab4|d5 f#4 e4 f#4 d4 f#4 e4 f#4|d5 g4 f#4 g4 d4 g4 f#4 g4|c5 e4 d4 e4 c4 e4 d4 e4|c5 f4 e4 f4 c4 f4 e4 f4|bb4 f4 eb4 f4 d4 f4 eb4 f4')],
  ['Pequeña fuga en sol menor · Bach', .16, 7, 1, 1, 'g4/3 d5 bb4/4 a4/2 g4 bb4 a4 g4 f#4 a4 d4/3 g4/2 d4 a4 d4 bb4 a4/1 g4 a4/2 d4 g4 d4/1 g4 a4/2 d4/1 a4 bb4/2 a4/1 g4 a4 d4'],
  ['Fuga en do menor · Bach', .16, 0, 1, 1, 'c5/1 b4 c5/2 g4 ab4 c5/1 b4 c5/2 d5 g4 c5/1 b4 c5/2 d5 f4/1 g4 ab4/3 g4/1 f4 eb4/3'],
  ['Bourrée en mi menor · Bach', .17, 4, 1, 1, 'e5/1 f#5 g5/2 f#5/1 e5 d#5/2 e5/1 f#5 b4/2 c#5/1 d#5 e5/2 d5/1 c5 b4/2 a4/1 g4 f#4/2 g4/1 a4 b4 a4 g4 f#4 e4/2'],
  ['Invención n.º 1 · Bach', .16, 0, 0, 1, 'c4/1 d4 e4 f4 d4 e4 c4 g4/2 c5 b4 c5 d5/1 g4 a4 b4 c5 a4 b4 g4 d5/2 g5 f5 g5 e5/1 a5 g5 f5 e5 g5 f5 a5 g5 f5 e5 d5 c5 e5 d5 f5 e5 d5 c5 b4 a4 c5 b4 d5 c5 b4 a4 g4 f#4 a4 g4 b4 a4/2'],
  ['Invención n.º 4 · Bach', .16, 2, 1, 1, 'd4/1 e4 f4 g4 a4 bb4 c#4 bb4 a4 g4 f4 e4 f4/2 a4 d5 g4 c#5 e5 d5/1 e5 f5 g5 a5 bb5 c#5 bb5 a5 g5 f5 e5 f5/2'],
  ['Sinfonía n.º 40 · Mozart', .17, 7, 1, 1, 'eb5/1 d5 d5/2 eb5/1 d5 d5/2 eb5/1 d5 d5/2 bb5/3 bb5/1 a5 g5/2 g5/1 f5 eb5/2 eb5/1 d5 c5/2 c5/3 d5/1 c5 c5/2 d5/1 c5 c5/2 d5/1 c5 c5/2 a5/3 a5/1 g5 f#5/2 f#5/1 eb5 d5/2 d5/1 c5 bb4/3'],
  ['Sonata en la · Mozart', .19, 9, 0, 1, 'c#5/3 d5/1 c#5/2 e5/3 e5/2 b4/3 c#5/1 b4/2 d5/3 d5/2 a4/3 a4/2 b4/3 b4/2 c#5/3 e5/2 d5 c#5 b4/3 c#5/3 d5/1 c#5/2 e5/3 e5/2 b4/3 c#5/1 b4/2 d5/3 d5/2 a4/3 b4/2 c#5/3 d5/2 c#5/3 b4 a4'],
  ['Sinfonía Sorpresa · Haydn', .2, 0, 0, 1, 'c5/1 c5 e5 e5 g5 g5 e5/2 f5/1 f5 d5 d5 b4 b4 g4/2 c5/1 c5 e5 e5 g5 g5 e5/2 c6/1 c6 f#5 f#5 g5/2 g5'],
  ['Sonatina · Clementi', .15, 0, 0, 1, 'c5/3 e5/2 c5 g4/3 g4 c5 e5/2 c5 g5/3 f5/1 e5 d5 c5 b4 c5 b4 c5 d5 c5 b4 a4 g4/3'],
  ['Arabesca · Burgmüller', .14, 9, 1, 1, 'a4/1 b4 c5 b4 a4/3 a4/1 b4 c5 d5 e5/3 d5/1 e5 f5 g5 a5/3 a5/1 b5 c6 d6 e6/3'],
  ['Ensueño · Schumann', .24, 5, 0, 1, 'c4/2 f4 e4/1 f4 a4 c5 f5 f5/2 e5/1 d5 c5 f5 g4 a4 bb4 d5 f4 g4 a4 c5 g4/2'],
  ['Danza del Hada de Azúcar · Chaikovski', .18, 4, 1, 1, 'g5/1 e5 g5/2 f#5 d#5 e5 d5/1 d5 d5/2 c#5/1 c#5 c#5/2 c5/1 c5 c5/2 b4/1 e5 c5 e5 b4/3'],
  ['Sinfonía del Nuevo Mundo · Dvořák', .22, 0, 0, 1, 'e4/2 g4/1 g4/2 e4/2 d4/1 c4/2 d4/2 e4/1 g4/2 e4/1 d4/2 e4/2 g4/1 g4/2 e4/2 d4/1 c4/2 d4 e4 d4 c4/1 c4/2'],
  ['Humoresque · Dvořák', .15, 7, 0, 1, 'g4/3 a4/1 g4/3 a4/1 b4/3 d5/1 e5/3 d5/1 g5/3 f#5/1 a5/3 g5/1 f#5/3 a5/1 g5/3 e5/1 d5/3'],
  ['El Danubio azul · Strauss', .16, 2, 0, 1, 'd4/2 f#4 a4 a4/3 a5/2 a5/3 f#5/2 f#5/3 d4/2 d4 f#4 a4 a4/3 a5/2 a5/3 g5/2 g5/3 c#4/2 c#4 e4 b4 b4/3 b5/2 b5/3 g5/2 g5/3 c#4/2 c#4 e4 b4 b4/3 b5/2 b5/3 f#5/2 f#5/3 d4/2 d4 f#4 a4 d5 d5/3 d6/2 d6/3 a5/2 a5/3 d4/2 d4 f#4 a4 d5 d5/3 d6/2 d6/3 b5/2 b5/3 e4/2 e4 g4 b4 b4/3 g#4/2 a4 f#5/3 d5/2 f#4 f#4/3 e4/2 b4/3 a4/2 d4/3'],
  ['Toreador · Bizet', .16, 5, 0, 1, 'c5/3 d5/2 c5/1 a4/3 a4 a4/2 g4/1 a4/2 bb4/1 a4/3 bb4/3 g4/2 c5/1 a4/3 f4/3 d4/2 g4/1 c4/3'],
  ['Coro nupcial · Wagner', .17, 5, 0, 1, 'c4/3 f4/2 f4/1 f4/3 c4/3 g4/2 e4/1 f4/3 c4/3 f4/2 bb4/1 bb4/3 a4/2 g4/1 f4/3 e4/2 f4/1 g4/3'],
  ['La cabalgata de las valquirias · Wagner', .14, 11, 1, 1, 'b4/2 f#4/1 b4/2 d5/3 b4 d5/2 b4/1 d5/2 f#5/3 d5 f#5/2 d5/1 f#5/2 a5/3 a4 d5/2 a4/1 d5/2 f#5/3'],
  ['El vuelo del moscardón · Rimski-Kórsakov', .12, 9, 1, 1, 'e5/1 d#5 d5 c#5 d5 c#5 c5 b4 c5 b4 bb4 a4 g#4 g4 f#4 f4 e4 d#4 d4 c#4 d4 c#4 c4 b3 e4 d#4 d4 c#4 c4 f4 e4 d#4 e4 d#4 d4 c#4 c4 c#4 d4 d#4'],
  ['Cuadros de una exposición · Músorgski', .19, 10, 0, 1, 'g4/2 f4 bb4 c5/1 f5 d5/2 c5/1 f5 d5/2 bb4 c5 g4 f4'],
  ['El Moldava · Smetana', .18, 4, 1, 1, 'b4/1 e5/2 f#5/1 g5/2 a5/1 b5/3 b5 c6 c6 b5 a5 a5/2 a5/1 g5/3 g5 f#5 f#5 e5'],
  ['Greensleeves · popular inglesa', .17, 9, 1, 1, 'a4/2 c5/3 d5/2 e5/3 f5/1 e5/2 d5/3 b4/2 g4/3 a4/1 b4/2 c5/3 a4/2 a4/3 g#4/1 a4/2 b4/3 g#4/2 e4/3 a4/2 c5/3 d5/2 e5/3 f5/1 e5/2 d5/3 b4/2 g4/3 a4/1 b4/2 c5/3 b4/1 a4/2 g#4/3 f#4/1 g#4/2 a4/3 g5/3 g5 f#5/1 e5/2 d5/3 b4/2 g4/3 a4/1 b4/2 c5/3 a4/2 a4/3 g#4/1 a4/2 b4/3 g#4/2 e4/3 g5/3 g5 f#5/1 e5/2 d5/3 b4/2 g4/3 a4/1 b4/2 c5/3 b4/1 a4/2 g#4/3 f#4/1 g#4/2 a4/3'],
  ['Scarborough Fair · popular inglesa', .18, 2, 1, 1, 'd4/3 d4/2 a4/3 a4/2 e4/3 f4/1 e4/2 d4/3 a4/2 c5/3 d5/2 c5 a4 b4 g4 a4/3 d5 d5/2 d5 c5/3 a4/2 a4 g4 f4 e4 c4/3 d4/3 a4/2 g4/3 f4/2 e4 d4 c4 d4/3'],
  ['Amazing Grace · popular', .2, 7, 0, 1, 'd4/2 g4/3 b4/1 g4 b4/3 a4/2 g4/3 e4/2 d4/3 d4/2 g4/3 b4/1 g4 b4/3 a4/2 d5/3 b4/2 d5/3 b4/1 g4 b4/3 a4/2 g4/3 e4/2 d4/3 d4/2 g4/3 b4/1 g4 b4/3 a4/2 g4/3'],
  ['Auld Lang Syne · popular escocesa', .17, 5, 0, 1, 'c4/2 f4/3 f4/1 f4/2 a4 g4/3 f4/1 g4/2 a4 f4/3 f4/1 a4/2 c5 d5/3 d5/2 c5/3 a4/1 a4/2 f4 g4/3 f4/1 g4/2 a4 f4/3 d4/1 d4/2 c4 f4/3 d5/2 c5/3 a4/1 a4/2 f4 g4/3 f4/1 g4/2 d5 c5/3 a4/1 a4/2 c5 d5/3 d5/2 c5/3 a4/1 a4/2 f4 g4/3 f4/1 g4/2 a4 f4/3 d4/1 d4/2 c4 f4/3'],
  ['Aire de Londonderry · popular irlandesa', .2, 0, 0, 1, 'b3/1 c4 d4 e4/3 d4/1 e4 a4 g4 e4 d4 c4 a3/3 c4/1 e4 f4 g4/3 a4/1 g4 e4 c4 e4 d4/3 b3/1 c4 d4 e4/3 d4/1 e4 a4 g4 e4 d4 c4 a3/3 b3/1 c4 d4 e4/3 f4/1 e4 d4 c4 d4 c4/3 g4/1 a4 b4 c5/3 b4/1 b4 a4 g4 a4 g4 e4 c4/3 g4/1 a4 b4 c5/3 b4/1 b4 a4 g4 e4 d4/3 g4/1 g4 g4 e5/3 d5/1 d5 c5 a4 c5 g4 e4 c4/3 b3/1 c4 d4 e4 a4 g4 e4 d4 c4 a3 b3 c4/3'],
  ['Sakura · popular japonesa', .2, 9, 1, 1, 'a4/2 a4 b4/3 a4/2 a4 b4/3 a4/2 b4 c5 b4 a4 b4/1 a4 f4/3 e4/2 c4 e4 f4 e4 e4/1 c4 b3/3 a4/2 b4 c5 b4 a4 b4/1 a4 f4/3 e4/2 c4 e4 f4 e4 e4/1 c4 b3/3 a4/2 a4 b4/3 a4/2 a4 b4/3 e4/2 f4 b4/1 a4 f4/2 e4/3'],
  ['When the Saints Go Marching In · popular', .17, 0, 0, 1, 'c4/2 e4 f4 g4/3 c4/2 e4 f4 g4/3 c4/2 e4 f4 g4/3 e4 c4 e4 d4 e4/2 e4 d4 c4/3 c4/2 e4/3 g4 g4/2 f4/3 e4/2 f4 g4/3 e4 c4 d4 c4'],
  ['Drunken Sailor · popular marinera', .14, 2, 1, 1, 'a4/2 a4/1 a4 a4/2 a4/1 a4 a4/2 d4 f4 a4 g4/2 g4/1 g4 g4/2 g4/1 g4 g4/2 c4 e4 g4 a4/2 a4/1 a4 a4/2 a4/1 a4 a4/2 b4 c5 d5 c5 a4 g4 e4 d4/3 d4'],
].map(([n, u, r, m, piano, s]) => {  const P = { c: 0, d: 2, e: 4, f: 5, g: 7, a: 9, b: 11 }, o = []; let d = 1; o.d = []; o.u = u; o.r = r; o.m = m; o.piano = piano; o.n = n;
  for (const q of s.trim().split(/\s+/)) { const z = /^([a-g])([#b]?)(\d)(?:\/([\d.]+))?$/.exec(q); if (!z) throw new Error('nota ' + q + ' en ' + n); if (z[4]) d = +z[4]; o.push(12 * (+z[3] + 1) + P[z[1]] + (z[2] === '#' ? 1 : z[2] ? -1 : 0)); o.d.push(d); } return [n, o];
});
const PIANO = SONGS.map(s => s[1]).filter(s => s.piano);          // las que se sortean solas
/* lee un .mid y devuelve la línea más aguda como lista de notas */
function readMidi(buf) {
  const d = new DataView(buf), u8 = new Uint8Array(buf); let p = 0; const str = n => { let s = ''; for (let i = 0; i < n; i++) s += String.fromCharCode(u8[p + i]); p += n; return s; }; if (str(4) !== 'MThd') throw new Error('midi'); const hl = d.getUint32(p); p += 4; const nt = d.getUint16(p + 2), div = d.getUint16(p + 4) & 0x7fff || 480; p += hl; const ev = [];
  for (let t = 0; t < nt && p < u8.length - 8; t++) { const id = str(4), len = d.getUint32(p); p += 4; const end = p + len; if (id !== 'MTrk') { p = end; continue; } let tick = 0, st = 0; const vl = () => { let v = 0, b; do { b = u8[p++]; v = v * 128 + (b & 127); } while (b & 128 && p < end); return v; }; while (p < end) { tick += vl(); let b = u8[p]; if (b & 128) { st = b; p++; } else b = st; if (st === 0xff) { p++; const n = vl(); p += n; st = 0; continue; } if (st === 0xf0 || st === 0xf7) { const n = vl(); p += n; continue; } const k = st & 0xf0, ch = st & 15; if (k === 0xc0 || k === 0xd0) { p++; continue; } const a = u8[p++], c = u8[p++]; if (k === 0x90 && c > 0 && ch !== 9) ev.push([tick, a]); } p = end; }
  ev.sort((a, b) => a[0] - b[0] || b[1] - a[1]); const o = []; let last = -1e9; for (const [t, n] of ev) if (t - last > div / 16) { o.push(n); last = t; if (o.length > 4000) break; } if (o.length < 2) throw new Error('vacío'); return o;
}
