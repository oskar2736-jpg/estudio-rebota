/* catalog.js: nombre, descripción y ajustes de cada modo.
   Ajustes: r = deslizador [min, max, paso, unidad], c = opciones [[texto, valor], …]. T: duración típica en segundos. */
'use strict';
const SHAPES = [['Círculo', 0], ['Triángulo', 3], ['Cuadrado', 4], ['Pentágono', 5], ['Hexágono', 6], ['Octógono', 8]];
const FXB = { k: 'fxb', n: 'Al romper', c: [['Confeti', 0], ['Trozos', 1], ['Onda', 2], ['Todo', 3]] };
const VEL = { k: 'v', n: 'Velocidad de la bola', r: [600, 2200, 50] }, SIZ = { k: 'size', n: 'Tamaño de la bola', r: [12, 48, 1] };
const GROUPS = ['Bola y muro', 'Se multiplican', 'Llenan y revientan', 'Ritmo y dibujo', 'Espacio y naturaleza', 'Nuevos anillos', 'Prensas', 'Mazas y rarezas', 'Gym: a ritmo y con drop'];
const KID = { k: 'kids', n: 'Bolas que salen de cada una', r: [2, 6, 1] }, VPR = { k: 'vel', n: 'Rapidez de la prensa', r: [.4, 2.5, .1, '×'] }, VGO = { ...VPR, n: 'Rapidez de los golpes' }, CAP = { k: 'N', n: 'Bolas hasta reventar', r: [150, 700, 10] }, ALT = { k: 'alto', n: 'Tamaño de la prensa', r: [.2, .95, .05] };
const CAP2 = { ...CAP, r: [200, 900, 10] }, GRA = { k: 'gr', n: 'Gravedad', c: [['No', 0], ['Sí', 1]] }, EST = { k: 'es', n: 'Estelas', c: [['Sí', 1], ['No', 0]] };
const MODES = [
  /* duro: golpes sueltos y a contratiempo de las canciones de hardcore. Miniaturas en modos6.webp */
  { id: 'duroconos', gym: 1, duro: 1, g: 8, p: 36, T: 25, n: 'Mazas de acero', d: 'Dos mazas dan vueltas al anillo y chocan en cada golpe.', o: [CAP2, EST, GRA, VEL] },
  { id: 'duroiris', gym: 1, duro: 1, g: 8, p: 37, T: 25, n: 'Diafragma', d: 'Seis cuchillas se cierran como el ojo de una cámara.', o: [CAP2, EST, GRA, VEL] },
  { id: 'durotriple', gym: 1, duro: 1, g: 8, p: 38, T: 25, n: 'Triple prensa', d: 'Los lados, el techo y, en el último golpe, las tres a la vez.', o: [CAP2, EST, GRA, VEL] },
  /* gym: van al ritmo de una canción de beats.js. p del 24 al 35: miniatura en modos5.webp */
  { id: 'gympress', gym: 1, g: 8, p: 24, T: 17, n: 'A compás', d: 'Cae del techo clavada al ritmo. Bola que aplasta, bola que se multiplica.', o: [CAP, ALT, VEL] },
  { id: 'gymside', gym: 1, g: 8, p: 25, T: 24, n: 'De pared a pared', d: 'Ida y vuelta a paso constante. Cada pared, un golpe de bombo.', o: [CAP, ALT, VEL] },
  { id: 'gymclap', gym: 1, g: 8, p: 26, T: 28, n: 'Palmada', d: 'Dos placas que dan palmas en el centro, siempre a tiempo.', o: [CAP, ALT, VEL] },
  { id: 'gymbite', gym: 1, g: 8, p: 27, T: 26, n: 'Mordisco', d: 'Muerde desde arriba y desde abajo al compás del bajo.', o: [CAP, ALT, VEL] },
  { id: 'gymfour', gym: 1, g: 8, p: 28, T: 19, n: 'Cuatro tiempos', d: 'Uno, dos, tres, cuatro: cada martillo tiene su golpe.', o: [CAP, { k: 'n', n: 'Martillos', r: [2, 6, 1] }, VEL] },
  { id: 'gymswap', gym: 1, g: 8, p: 29, T: 23, n: 'Balancín', d: 'Medio techo y medio suelo se turnan, uno en cada pulso.', o: [CAP, ALT, VEL] },
  { id: 'gymcross', gym: 1, g: 8, p: 30, T: 29, n: 'Yunque', d: 'Cuatro prensas en círculo contra un bloque que no se rompe.', o: [CAP, ALT, VEL] },
  { id: 'gymwoof', gym: 1, g: 8, p: 31, T: 34, n: 'Altavoz', d: 'El altavoz se hincha con cada bombo y aprieta contra el aro.', o: [CAP, { k: 'rd', n: 'Tamaño del altavoz', r: [90, 220, 5] }, VEL] },
  { id: 'gymeq', gym: 1, g: 8, p: 32, T: 29, n: 'Ecualizador', d: 'Las barras de sonido suben por turnos y golpean el techo.', o: [CAP, { k: 'n', n: 'Barras', r: [4, 8, 1] }, VEL] },
  { id: 'gymbar', gym: 1, g: 8, p: 33, T: 34, n: 'Barra de pesas', d: 'Arriba y abajo, repetición tras repetición, sin perder el ritmo.', o: [CAP, { k: 'rd', n: 'Tamaño de los discos', r: [70, 150, 2] }, VEL] },
  /* p: sitio de su miniatura en modos3.webp (del 0 al 11) o en modos4.webp (del 12 al 23) */
  { id: 'press', g: 6, p: 0, T: 26, n: 'Prensa', d: 'Una prensa va de lado a lado. Bola que aplasta, bola que se duplica.', o: [KID, VPR, CAP, ALT, VEL] },
  { id: 'pressbig', g: 6, p: 1, T: 18, n: 'Prensa gigante', d: 'Lenta, enorme y sin escapatoria. De cada bola salen tres.', o: [KID, VPR, CAP, ALT, VEL] },
  { id: 'pressfast', g: 6, p: 2, T: 28, n: 'Prensa turbo', d: 'Pequeña y rapidísima: va y viene sin parar un segundo.', o: [KID, VPR, CAP, ALT, VEL] },
  { id: 'pressrush', g: 6, p: 3, T: 29, n: 'Bloque', d: 'Un cuadrado cruza en diagonal y aplasta contra las cuatro paredes.', o: [KID, VPR, CAP, ALT, VEL] },
  { id: 'presspinch', g: 6, p: 4, T: 23, n: 'Pinza', d: 'Dos placas se cierran cada vez en un sitio distinto.', o: [KID, VPR, CAP, ALT, VEL] },
  { id: 'presshammer', g: 6, p: 5, T: 29, n: 'Martillo', d: 'Persigue a las bolas por el techo y baja a por ellas.', o: [KID, VPR, CAP, { k: 'ancho', n: 'Ancho del martillo', r: [70, 300, 10] }, VEL] },
  { id: 'pressdisc', g: 6, p: 6, T: 31, n: 'Disco', d: 'Un disco macizo cruza el anillo y duplica lo que aplasta contra el borde.', o: [KID, VPR, CAP, { k: 'rd', n: 'Tamaño del disco', r: [90, 240, 5] }, VEL] },
  { id: 'presspiston', g: 6, p: 7, T: 23, n: 'Pistones', d: 'Salen de las dos paredes por turnos y nunca sabes cuál toca.', o: [KID, VPR, CAP, { k: 'n', n: 'Pistones', r: [3, 7, 1] }, VEL] },
  { id: 'pressroll', g: 6, p: 8, T: 35, n: 'Rodillo', d: 'Va y viene por el suelo. Bola que aplasta, bola que se multiplica.', o: [KID, VPR, CAP, { k: 'rd', n: 'Tamaño del rodillo', r: [110, 260, 5] }, VEL] },
  { id: 'pressduo', g: 6, p: 9, T: 23, n: 'Vaivén', d: 'Varias prensas apiladas que van en sentidos contrarios.', o: [KID, VPR, CAP, { k: 'n', n: 'Prensas', r: [2, 5, 1] }, VEL] },
  { id: 'presskeys', g: 6, p: 10, T: 26, n: 'Teclas', d: 'Una fila de martillos que caen uno tras otro, como un piano.', o: [KID, VPR, CAP, { k: 'n', n: 'Martillos', r: [3, 7, 1] }, VEL] },
  { id: 'presssplit', g: 6, p: 11, T: 25, n: 'En pedazos', d: 'Una bola enorme que cada golpe parte en trozos más pequeños.', o: [KID, VPR, { k: 'rm', n: 'Tamaño del último trozo', r: [17, 34, 1] }, ALT, VEL] },
  { id: 'mace', g: 7, p: 12, T: 31, n: 'Maza', d: 'Una bola de pinchos con cadena barre la caja de lado a lado.', o: [KID, VGO, CAP, { k: 'rd', n: 'Tamaño de la maza', r: [70, 190, 5] }, VEL] },
  { id: 'maces', g: 7, p: 13, T: 20, n: 'Tres mazas', d: 'Cuelgan del mismo gancho y cada una va a su ritmo.', o: [KID, VGO, CAP, { k: 'rd', n: 'Tamaño de las mazas', r: [40, 95, 5] }, VEL] },
  { id: 'crane', g: 7, p: 14, T: 36, n: 'Demolición', d: 'La grúa va y viene, y su bola gigante se balancea a lo loco.', o: [KID, VGO, CAP, { k: 'rd', n: 'Tamaño de la bola de hierro', r: [70, 190, 5] }, VEL] },
  { id: 'flail', g: 7, p: 15, T: 27, n: 'Molinillo', d: 'Mazas encadenadas al centro que aplastan bolas por todo el borde.', o: [KID, VGO, CAP, { k: 'n', n: 'Mazas', r: [1, 5, 1] }, VEL] },
  { id: 'slam', g: 7, p: 16, T: 30, n: 'Mazazo', d: 'Un mazo enorme cae a un lado, luego al otro, y vuelta a empezar.', o: [KID, VGO, CAP, { k: 'rd', n: 'Tamaño del mazo', r: [35, 85, 1] }, VEL] },
  { id: 'saw', g: 7, p: 17, T: 25, n: 'Sierra', d: 'Da la vuelta a la caja y corta las bolas que aplasta contra la pared.', o: [KID, VGO, CAP, { k: 'n', n: 'Sierras', r: [1, 4, 1] }, { k: 'rd', n: 'Tamaño de la sierra', r: [60, 190, 5] }, VEL] },
  { id: 'glove', g: 7, p: 18, T: 28, n: 'Guantes', d: 'Dos guantes de boxeo con muelle apuntan y sueltan el puñetazo.', o: [KID, VGO, CAP, { k: 'rd', n: 'Tamaño de los guantes', r: [70, 140, 2] }, VEL] },
  { id: 'flip', g: 7, p: 19, T: 35, n: 'Aletas', d: 'Como en un pinball, pero las aletas se cierran como tijeras.', o: [KID, VGO, CAP, { k: 'rd', n: 'Largo de las aletas', r: [290, 400, 10] }, VEL] },
  { id: 'blades', g: 7, p: 20, T: 33, n: 'Hélice', d: 'Gira a ras del suelo y multiplica las bolas que aplasta contra él.', o: [KID, VGO, CAP, { k: 'n', n: 'Aspas', r: [1, 3, 1] }, { k: 'rd', n: 'Largo de las aspas', r: [150, 360, 10] }, VEL] },
  { id: 'yoyo', g: 7, p: 21, T: 40, n: 'Yoyó', d: 'Sale disparado del centro a por una bola y vuelve por su cuerda.', o: [KID, VGO, CAP, { k: 'rd', n: 'Tamaño del yoyó', r: [50, 150, 2] }, VEL] },
  { id: 'eater', g: 7, p: 22, T: 40, n: 'Tragón', d: 'Un bicho que muerde las bolas contra la pared y las multiplica.', o: [KID, VGO, CAP, { k: 'rd', n: 'Tamaño del bicho', r: [70, 180, 2] }, VEL] },
  { id: 'snake', g: 7, p: 23, T: 38, n: 'Serpiente', d: 'Repta detrás de las bolas y multiplica la que aplasta contra la pared.', o: [KID, VGO, CAP, { k: 'n', n: 'Largo de la serpiente', r: [4, 18, 1] }, VEL] },
  /* h: sitio de su miniatura en modos2.webp */
  { id: 'tunnel', g: 5, h: 0, T: 41, n: 'Túnel sin fin', d: 'Sale de un anillo y ya hay otro. La cámara se aleja y no se acaba.', o: [{ k: 'n', n: 'Anillos', r: [8, 50, 1] }, { k: 'gap', n: 'Hueco', r: [.4, 1.1, .02] }, VEL, SIZ] },
  { id: 'vault', g: 5, h: 1, T: 30, n: 'Caja fuerte', d: 'Cada pocos golpes encaja un aro. Con todos en línea, sale disparada.', o: [{ k: 'nl', n: 'Cajas', r: [1, 6, 1] }, { k: 'hits', n: 'Golpes por aro', r: [1, 8, 1] }, VEL, SIZ] },
  { id: 'fuse', g: 5, h: 2, T: 24, n: 'Mecha', d: 'El muro prende donde la bola golpea y se va quemando.', o: [{ k: 'n', n: 'Muros', r: [3, 22, 1] }, { k: 'burn', n: 'Rapidez del fuego', r: [60, 600, 10] }, VEL, SIZ, FXB] },
  { id: 'core', g: 5, h: 3, T: 29, n: 'Asalto al núcleo', d: 'La clásica al revés: hay que entrar y reventar el centro.', o: [{ k: 'n', n: 'Escudos', r: [1, 7, 1] }, { k: 'hp', n: 'Vida del núcleo', r: [1, 25, 1] }, { k: 'rot', n: 'Giro de los escudos', r: [0, 3, .1] }, VEL, { ...SIZ, r: [12, 30, 1] }] },
  { id: 'poly', g: 5, h: 4, T: 25, n: 'Polígonos', d: 'Enciende todos los lados y revienta. El siguiente tiene uno más.', o: [{ k: 'n', n: 'Figuras', r: [2, 7, 1] }, { k: 'hl', n: 'Golpes por lado', r: [1, 5, 1] }, VEL, { ...SIZ, r: [12, 28, 1] }] },
  { id: 'race', g: 5, h: 5, T: 23, n: 'Carrera', d: 'Cuatro colores, los mismos muros. Gana el primero que sale.', o: [{ k: 'n', n: 'Muros', r: [2, 8, 1] }, { k: 'gap', n: 'Hueco', r: [.4, 1.1, .02] }, { ...VEL, r: [300, 1300, 20] }] },
  { id: 'survive', g: 5, h: 6, T: 26, n: 'Último en pie', d: 'La zona de pinchos gira y crece. Sólo queda una bola.', o: [{ k: 'n', n: 'Bolas', r: [4, 40, 1] }, { k: 'nz', n: 'Zonas de pinchos', r: [1, 4, 1] }, VEL, SIZ] },
  { id: 'duel', g: 5, h: 7, T: 38, n: 'Conquista', d: 'Cada bola pinta el anillo de su color. Sin trozo, desapareces.', o: [{ k: 'K', n: 'Colores', r: [2, 6, 1] }, VEL, SIZ] },
  { id: 'classic', g: 0, T: 34, n: 'Clásica', d: 'Muros con un hueco que giran. Los rebotes van trayendo más bolas, poco a poco.', o: [{ k: 'n', n: 'Muros', r: [3, 20, 1] }, { k: 'gap', n: 'Hueco', r: [.24, 1, .02] }, { k: 'rot', n: 'Giro de los muros', r: [0, 3, .1] }, { k: 'nb', n: 'Bolas al empezar', r: [1, 4, 1] }, { k: 'mas', n: 'Bolas que nacen al rebotar', r: [0, 20, 1] }, VEL, SIZ, FXB] },
  { id: 'escapex', g: 0, T: 41, n: 'Escapa y multiplica', d: 'Cada bola que se escapa trae varias nuevas. De una a cientos.', o: [{ k: 'add', n: 'Bolas nuevas por escape', r: [2, 8, 1] }, { k: 'cap', n: 'Máximo de bolas', r: [60, 480, 10] }, { k: 'gap', n: 'Hueco', r: [.26, 1, .02] }, { k: 'rot', n: 'Giro del muro', r: [0, 3, .1] }, VEL, SIZ, FXB] },
  { id: 'freeze', g: 0, T: 43, n: 'Acumula', d: 'Si no escapa a tiempo se congela y estorba a la siguiente.', o: [{ k: 'N', n: 'Bolas hasta reventar', r: [20, 70, 1] }, { k: 'life', n: 'Tiempo antes de congelarse', r: [.8, 4, .1, ' s'] }, SIZ, FXB] },
  { id: 'grow', g: 0, T: 36, n: 'Crece', d: 'Engorda en cada rebote y deja un tubo de aros hasta llenarlo todo.', o: [{ k: 'k', n: 'Cuánto engorda', r: [2, 12, .2, ' %'] }, { k: 'line', n: 'Grosor del trazo', r: [2, 9, .5] }, { ...VEL, r: [700, 1900, 50] }] },
  { id: 'lines', g: 0, T: 36, n: 'Líneas', d: 'Cada punto de rebote queda atado a la bola por una línea.', o: [{ k: 'N', n: 'Líneas', r: [40, 220, 5] }, { k: 'nb', n: 'Bolas', r: [1, 3, 1] }, VEL, SIZ] },
  { id: 'paint', g: 0, T: 30, n: 'Pinta', d: 'La bola va dejando pintura hasta cubrir el círculo entero.', o: [{ k: 'dh', n: 'Cambio de color', r: [.02, .6, .02] }, VEL, { ...SIZ, r: [18, 60, 1] }] },
  { id: 'target', g: 0, T: 37, n: 'Dianas', d: 'Hay que encender cada tramo del muro. Cada ronda va más rápida.', o: [{ k: 'nl', n: 'Rondas', r: [1, 5, 1] }, VEL, SIZ, FXB] },
  { id: 'shatter', g: 0, T: 32, n: 'Grietas', d: 'Los muros se agrietan golpe a golpe hasta que revientan.', o: [{ k: 'n', n: 'Muros', r: [2, 9, 1] }, { k: 'hp', n: 'Golpes que aguanta', r: [1, 5, 1] }, VEL, SIZ, FXB] },
  { id: 'match', g: 0, T: 34, n: 'Color con color', d: 'Un tramo sólo se rompe si la bola lleva su mismo color.', o: [{ k: 'nc', n: 'Colores', r: [2, 6, 1] }, { k: 'nl', n: 'Rondas', r: [1, 5, 1] }, VEL, SIZ, FXB] },
  { id: 'portal', g: 0, T: 29, n: 'Portales', d: 'Entra por un color, sale por su gemelo y a veces se duplica.', o: [{ k: 'P', n: 'Parejas de portales', r: [2, 7, 1] }, { k: 'cap', n: 'Máximo de bolas', r: [40, 420, 10] }, VEL, SIZ, FXB] },

  { id: 'multiply', g: 1, T: 41, n: 'Multiplica', d: 'Cada golpe con la pared crea otra bola, hasta que revienta.', o: [{ k: 'sides', n: 'Recipiente', c: SHAPES }, { k: 'size', n: 'Tamaño final de las bolas', r: [10, 24, 1] }] },
  { id: 'escape', g: 1, T: 43, n: 'Fuga de anillos', d: 'Al salir de un anillo se rompe y nacen más bolas dentro.', o: [{ k: 'n', n: 'Anillos', r: [6, 22, 1] }, { k: 'cap', n: 'Máximo de bolas', r: [40, 520, 10] }] },
  { id: 'bricks', g: 1, T: 30, n: 'Muralla', d: 'Aros de ladrillos que giran. Cada pocos rotos sale otra bola.', o: [{ k: 'nl', n: 'Capas', r: [3, 9, 1] }, { k: 'every', n: 'Ladrillos por bola nueva', r: [3, 30, 1] }] },
  { id: 'mitosis', g: 1, T: 38, n: 'Mitosis', d: 'Una célula se divide y se divide hasta ocuparlo todo.', o: [{ k: 'max', n: 'Células', r: [80, 330, 10] }, { k: 'shape', n: 'Placa', c: [['Pantalla', 0], ['Redonda', 1]] }] },
  { id: 'cascade', g: 1, T: 44, n: 'Cascada', d: 'Cada puerta que cruzan las multiplica, y la cámara baja con ellas.', o: [{ k: 'gates', n: 'Puertas', r: [5, 18, 1] }, { k: 'cap', n: 'Máximo de bolas', r: [150, 950, 50] }] },
  { id: 'fission', g: 1, T: 32, n: 'Fisión', d: 'Las bolas rebotan libres. Cada núcleo que tocan se rompe y suelta más.', o: [{ k: 'k', n: 'Cantidad de núcleos', r: [.5, 1.6, .1, '×'] }] },
  { id: 'flock', g: 1, T: 34, n: 'Bandada', d: 'Una luz se duplica hasta ser un enjambre que baila.', o: [{ k: 'M', n: 'Tamaño del enjambre', r: [200, 1300, 50] }] },

  { id: 'merge', g: 2, T: 40, n: 'Fusión', d: 'Dos iguales se unen en una mayor, hasta quedar una gigante.', o: [{ k: 'nD', n: 'Bolas que salen', r: [90, 280, 10] }, { k: 'rs', n: 'Tamaño', r: [17, 30, 1] }] },
  { id: 'tower', g: 2, T: 28, n: 'Torre', d: 'La bola va y viene contra discos de cristal. En cada golpe rompe más.', o: [{ k: 'pat', n: 'Subida', c: [['Fibonacci', 0], ['Suave', 1], ['Doble', 2]] }, { k: 'seg', n: 'Dibujo del disco', c: [['Liso', 0], ['3', 3], ['5', 5], ['8', 8]] }] },
  { id: 'net', g: 2, T: 36, n: 'Red elástica', d: 'Las bolas rebotan dentro de una goma que cede y cede, hasta partirse.', o: [{ k: 'max', n: 'Bolas', r: [120, 380, 10] }, { k: 'r', n: 'Tamaño', r: [13, 27, 1] }] },
  { id: 'domino', g: 2, T: 32, n: 'Dominó', d: 'Una ola de fichas que se acelera y descubre los colores.', o: [{ k: 'form', n: 'Recorrido', c: [['Espiral', 'spiral'], ['Doble', 'double'], ['Columnas', 'snake'], ['Anillos', 'rings']] }] },
  { id: 'jelly', g: 2, T: 36, n: 'Gelatina', d: 'Cuerpos blandos que flotan, chocan y llenan el recipiente.', o: [{ k: 'kind', n: 'Forma', c: [['Redondas', 0], ['Cubos', 1], ['Mezcla', 2]] }, { k: 'max', n: 'Cantidad', r: [12, 44, 1] }, { k: 'size', n: 'Tamaño', r: [.75, 1.35, .05, '×'] }] },
  { id: 'liquid', g: 2, T: 34, n: 'Líquido', d: 'Chorros de colores que flotan, rebotan y lo van llenando.', o: [{ k: 'st', n: 'Obstáculos', c: [['Uno', 0], ['Dos', 1], ['Tres', 2], ['Muchos', 3], ['Ninguno', 4]] }, { k: 'nc', n: 'Colores', r: [2, 7, 1] }, { k: 'jets', n: 'Chorros', r: [1, 2, 1] }] },
  { id: 'sand', g: 2, T: 40, n: 'Arena', d: 'Granos que rebotan y se pegan en capas, hasta que todo revienta.', o: [{ k: 'st', n: 'Obstáculos', c: [['Bola', 0], ['Clavos', 1], ['Rampas', 2], ['Tejados', 3], ['Ninguno', 4]] }, { k: 'sp', n: 'Chorros', r: [1, 4, 1] }] },
  { id: 'plinko', g: 2, T: 41, n: 'Clavos', d: 'Rebotan libres entre clavos y van formando una campana perfecta.', o: [{ k: 'cm', n: 'Color por', c: [['Columna', 0], ['Orden', 1], ['Altura', 2]] }, { k: 'bim', n: 'Montañas', c: [['Una', 0], ['Dos', 1]] }] },
  { id: 'bubble', g: 2, T: 34, n: 'Burbujas', d: 'Se inflan hasta encajar y luego explotan en cadena.', o: [{ k: 'form', n: 'Silueta', c: [['Círculo', 'circle'], ['Corazón', 'heart'], ['Estrella', 'star'], ['Gota', 'drop'], ['Luna', 'moon'], ['Árbol', 'tree'], ['Flor', 'flower'], ['Cuadro', 'square']] }, { k: 'max', n: 'Burbujas', r: [150, 700, 10] }, { k: 'kr', n: 'Color por', c: [['Tamaño', 0], ['Altura', 1], ['Giro', 2]] }] },
  { id: 'magnet', g: 2, T: 26, n: 'Imán', d: 'Recoge todos los puntos hasta formar una esfera.', o: [{ k: 'v', n: 'Velocidad', r: [.5, 2.2, .1, '×'] }, { k: 'form', n: 'Colores', c: [['Por altura', 0], ['Hueco oval', 1], ['Por giro', 2]] }] },

  { id: 'melody', g: 3, T: 40, n: 'Melodía', d: 'Rebota al ritmo por un túnel. Al final se ve la figura completa.', o: [{ k: 'fig', n: 'Figura final', c: [['Corazón', 'heart'], ['Círculo', 'circle'], ['Estrella', 'star'], ['Espiral', 'spiral'], ['Flor', 'flower']] }] },
  { id: 'rhythm', g: 3, T: 40, n: 'Ritmos', d: 'Cada bola lleva su compás y acaban golpeando todas a la vez.', o: [{ k: 'v', n: 'Recorrido', c: [['Círculos', 'circle'], ['Arcos', 'arc'], ['Botes', 'drop']] }, { k: 'N', n: 'Bolas', r: [8, 26, 1] }] },
  { id: 'threads', g: 3, T: 34, n: 'Hilos', d: 'Una estrella de hilos que se cierra exacta en el último rebote.', o: [{ k: 'N', n: 'Rebotes', r: [31, 101, 2] }, { k: 'M', n: 'Bolas', r: [1, 4, 1] }] },
  { id: 'fold', g: 3, T: 39, n: 'Pliegues', d: 'Aros que giran en 3D uno tras otro con cada golpe.', o: [{ k: 'N', n: 'Aros', r: [10, 34, 1] }, { k: 'sides', n: 'Forma', c: SHAPES.slice(0, 5) }] },
  { id: 'ripple', g: 3, T: 34, n: 'Olas', d: 'Cientos de esferas que ondulan con cada impacto.', o: [{ k: 'form', n: 'Dibujo', c: [['Aros', 'polar'], ['Panal', 'hex'], ['Girasol', 'sun']] }, { k: 'sy', n: 'Simetría', r: [2, 8, 1] }] },
  { id: 'mandala', g: 3, T: 38, n: 'Mandala', d: 'Pinceladas que rebotan reflejadas como en un caleidoscopio.', o: [{ k: 'K', n: 'Simetría', r: [3, 14, 1] }, { k: 'mir', n: 'Reflejo', c: [['Sí', 1], ['No', 0]] }] },
  { id: 'spiro', g: 3, T: 36, n: 'Espirógrafo', d: 'Engranajes que trazan flores y las cierran perfectas.', o: [{ k: 'nk', n: 'Flores', r: [1, 5, 1] }] },
  { id: 'sort', g: 3, T: 38, n: 'Orden', d: 'Colores revueltos que acaban en un degradado perfecto.', o: [{ k: 'v', n: 'Dibujo', c: [['Rueda', 'wheel'], ['Estallido', 'burst'], ['Barras', 'bars'], ['Pirámide', 'rows']] }, { k: 'alg', n: 'Método', c: [['Rápido', 'quick'], ['Mezcla', 'merge'], ['Montículo', 'heap'], ['Saltos', 'shell'], ['Por cifras', 'radix'], ['Peine', 'comb']] }] },

  { id: 'chaos', g: 4, T: 34, n: 'Bolas del caos', d: 'Cientos de bolas casi iguales se separan rebote a rebote y el tiempo retrocede.', o: [{ k: 'N', n: 'Bolas', r: [40, 420, 10] }, { k: 'T1', n: 'Rebobina a los', r: [8, 28, 1, ' s'] }] },
  { id: 'nova', g: 4, T: 37, n: 'Supernova', d: 'Una estrella traga materia, colapsa y estalla en galaxia.', o: [{ k: 'arms', n: 'Corrientes', r: [1, 7, 1] }, { k: 'garm', n: 'Brazos de la galaxia', r: [1, 6, 1] }] },
  { id: 'crystal', g: 4, T: 33, n: 'Copo de nieve', d: 'Un cristal de seis brazos que nunca sale igual.', o: [{ k: 'st', n: 'Tipo', c: [['Ramas finas', 0], ['Helecho', 1], ['Denso', 2]] }] },
  { id: 'territory', g: 4, T: 44, n: 'Territorio', d: 'Cada color conquista casillas hasta que uno lo cubre todo.', o: [{ k: 'K', n: 'Colores', r: [2, 5, 1] }, { k: 'cols', n: 'Casillas por fila', r: [12, 30, 1] }, { k: 'shape', n: 'Casillas', c: [['Redondeadas', 0], ['Cuadradas', 1], ['Puntos', 2]] }] },
];
const MODE = Object.fromEntries(MODES.map(m => [m.id, m]));
