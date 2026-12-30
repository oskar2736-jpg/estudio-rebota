# relax.mp3

Sonidos del apartado Relax (arena, nieve y tiza), hechos con grabaciones reales de dominio público (CC0 1.0). Cada sonido es un gesto entero de la grabación (un roce, una pisada, un puñado que cae), con su entrada y su salida naturales; los sonidos continuos son gestos encadenados, uno detrás de otro. No se amontonan capas: al hacerlo se pierde el grano y suena a soplido.

De Freesound (cada una con licencia CC0 comprobada en su página, https://freesound.org/s/NÚMERO/):
- arena: 851732 (IENBA)
- nieve: 677720 (AugustSandberg), 639269 (DigPro120)
- tiza: 77462 (ra_gun)
- toque de la tabla: 651294 (f3bbbo), 461940 (KaterinaGalasova)

Las posiciones de cada sonido están en la constante RELAX de js/sound.js. El tercer número de cada una es su momento fuerte (segundos desde el principio del trozo): el reproductor adelanta el trozo lo justo para que ese momento caiga exactamente en el contacto que se ve.

(La foto de arena de tex/arena.webp, que da el grano y las grietas a los modos Relax, es una imagen generada con Higgsfield y convertida en mosaico sin costuras.)

# prueba.mp3

Sonidos del apartado Prueba, hechos igual, sólo con grabaciones reales de dominio público (CC0 1.0, comprobada en la página de cada una, https://freesound.org/s/NÚMERO/). Las lluvias de piezas son la suma de muchos golpes sueltos de verdad, cada uno a su tiempo.
- cosas blandas (pluf, chuf, goma): 680447, 172489
- gominola que se estruja (estruja), sale de un cuello (ploc) y se posa (plaf): 559768, 575333, 258269, 609207, 548521, 523687, 794272, 172489
- madera que se desliza y encaja (desliza, encaja): 649898, un cajón de madera
- piezas y cubos (tecla; teclas y granitos son lluvias de cientos de esas mismas teclas, cada una a su tiempo): teclados mecánicos de sonido hondo, 869164 y 869165 (aliyahb) y 868632 (adamlenhart), más graves y sin la punta aguda
- mármol (losa, losita, posa): piezas de ajedrez que se posan (629181, Amatsuuu) y losas pequeñas de mármol (166081), bajadas de tono, sin punta y con una entrada de unos 40 ms, como sobre un paño. Piedra que rueda (gira): 316688 (Alex_hears_things). Piedra que roza (roza): 583994 (theoratkin) y 799521
- seda (velo, manto): almohada 728541 (trinitrotoluenedev)

Las posiciones están en la constante RELAX2 de js/sound.js, con el mismo formato.

# doblar.mp3

Los materiales de «Doblar materiales», también con grabaciones reales de freesound (CC0 1.0). Los blandos suenan sordos y con la entrada muy redonda; cuanto más duro es el material, más se oye el crujido:
- seda: 805465; papel: 851248, 841880; cuero: 559003; goma: 876917
- cobre: 556714, 457542; muelle: 457542, 369432
- madera: 338286, 518791, 637746; chocolate: 331136; cristal: 465946, 883995

Las posiciones están en la constante RELAX3 de js/sound.js.

# marmol.mp3

La piedra de «¿Encaja el mármol?», sólo con grabaciones reales de freesound (CC0 1.0). Manda el roce; los toques van flojos:
- mármol negro que toca mármol (mtok, mtic, mpon): 593486, sin el chasquido del primer instante, con un poco del mismo roce detrás
- piedra lisa que resbala (mroce): una piedra que frota el borde de un plato de porcelana (583994) y un cuenco de cristal que se desliza por una encimera (323002)

Las posiciones están en la constante RELAX4 de js/sound.js.

# Acabado suave

A las dos pistas se les ha dado el mismo repaso, sobre las mismas grabaciones y sin mover ningún tiempo: el arranque de cada golpe se redondea (de 1-3 ms a 3-12 ms), los agudos que raspan bajan entre 5 y 11 dB, los graves cálidos suben un poco y, en Prueba, se añade un reflejo cortísimo de cerca (no es una sala).
