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
- piezas de plástico (tac, cuentas): 345511, 721043, 833732
- bloques de madera (taco, tacos): 746613, 746614, 873306
- cosas blandas (pluf, chuf, goma): 680447, 172489
- gominola que se estruja (estruja), sale de un cuello (ploc) y se posa (plaf): 559768, 575333, 258269, 609207, 548521, 523687, 794272, 172489
- golpe seco (toc): 640204, 847272, 470710
- madera que se desliza y encaja (desliza, encaja): 649898, un cajón de madera
- mármol (losa, losita, posa): cada golpe junta dos tomas en el mismo instante, piezas de ajedrez que se posan en su tablero (629181, Amatsuuu) y, por debajo, losas pequeñas de mármol bajadas de tono (166081); la entrada se redondea a unos 17 ms y se quita el silbido de 1.000 Hz de la losa. Piedra que roza con piedra (roza): 799521, sin el retumbar grave

Las posiciones están en la constante RELAX2 de js/sound.js, con el mismo formato.

# Acabado suave

A las dos pistas se les ha dado el mismo repaso, sobre las mismas grabaciones y sin mover ningún tiempo: el arranque de cada golpe se redondea (de 1-3 ms a 3-12 ms), los agudos que raspan bajan entre 5 y 11 dB, los graves cálidos suben un poco y, en Prueba, se añade un reflejo cortísimo de cerca (no es una sala).
