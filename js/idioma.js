/* idioma.js: la página en español o en inglés. Todo está escrito en español; aquí se cambia lo que se ve, también lo que aparece después (avisos, ventanas, tarjetas).
   L(es, en): para frases con datos dentro. tr(es): busca en el diccionario; lo que no esté se queda igual. Los textos que salen dentro de los vídeos van siempre en inglés y no pasan por aquí.
   Para añadir una frase: una línea más en DIC, «español | inglés». */
'use strict';
const DIC = `
Inicio | Home
Bolas | Balls
Lucha | Fight
Favoritas | Favorites
Secciones | Sections
Modos | Modes
Ajustes | Settings
Cerrar | Close
Vídeos que se ven hasta el último rebote | Videos people watch to the very last bounce
Elige una animación, hazla tuya y descárgala en vertical y con sonido, lista para TikTok, Instagram y YouTube. | Pick an animation, make it yours and download it, vertical and with sound, ready for TikTok, Instagram and YouTube.
¿Por dónde empiezas? | Where do you want to start?
Arena ASMR | ASMR sand
Cortes, miles de cubitos y ni una nota de música | Clean cuts, thousands of tiny cubes and not a note of music
Rebotan, se multiplican y revientan al ritmo | They bounce, multiply and burst on the beat
Dos bolas con poderes y una sola ganadora | Two balls with powers, only one winner
Funciona en el navegador. Sin instalar nada y sin marca de agua. | Runs in your browser. Nothing to install and no watermark.
Escuchar | Hear it
Silenciar | Mute
Arena que se corta, cae y se amontona | Sand that gets cut, falls and piles up
Sólo se oye la arena, y cada corte suena justo cuando lo ves. | All you hear is the sand, and every cut sounds exactly when you see it.
Ver todo el ASMR | See all ASMR
Bolas que rebotan hasta reventar | Balls that bounce until they burst
Prensas, mazas, anillos y muros. Bola que se aplasta, bola que se multiplica. | Presses, maces, rings and walls. Crush a ball and it multiplies.
Ver todas las bolas | See all balls
Un vídeo en tres pasos | A video in three steps
1. Elige | 1. Pick
Si no te convence, pulsa otra vez: nunca salen dos iguales. | Not convinced? Press again: no two are ever the same.
2. Hazla tuya | 2. Make it yours
Colores, textura, velocidad, duración, música y la frase de arriba. | Colors, texture, speed, length, music and the line at the top.
3. Publícala | 3. Post it
Con la descripción y los hashtags escritos. Desde el ordenador, también puedes programarla con semanas de antelación. | With the caption and hashtags already written. On a computer you can also schedule it weeks ahead.
Planes | Plans
Todavía no están a la venta. De momento se puede usar todo, sin cuenta y sin pagar. | Not on sale yet. For now you can use everything, with no account and nothing to pay.
Abierto | Open
Ahora | Now
Mientras terminamos la página. | While we finish the site.
Todas las animaciones | Every animation
Vídeos de 1080 × 1920 a 60 fps | 1080 × 1920 videos at 60 fps
Sin marca de agua | No watermark
Empezar | Start
Creador | Creator
Próximamente | Coming soon
0 € | €0
15 € | €15
30 € | €30
al mes | a month
30 vídeos al mes: cada uno sale a 50 céntimos. | 30 videos a month: that is 50 cents each.
Todo lo del plan Abierto | Everything in Open
Entrar con tu cuenta de Google | Sign in with Google
Tus ajustes, en todos tus aparatos | Your settings on all your devices
Sin límite | Unlimited
Todos los vídeos que quieras. | As many videos as you want.
Todo lo del plan Creador | Everything in Creator
Sin contar vídeos | No video count
Preguntas | Questions
¿Tengo que instalar algo? | Do I have to install anything?
No, todo pasa en el navegador. Sólo si quieres que los vídeos se suban o se programen solos desde el ordenador hace falta una extensión de Chrome. | No, it all happens in your browser. Only if you want videos to upload or get scheduled by themselves from a computer do you need a Chrome extension.
¿Se puede usar desde el móvil? | Does it work on a phone?
Sí. El vídeo se crea en el propio móvil y desde ahí lo compartes o lo guardas. Los móviles antiguos tardan más. | Yes. The video is made on the phone itself, and you share it or save it from there. Older phones take longer.
¿De dónde sale el sonido? | Where does the sound come from?
De lo que pasa en la animación: cada corte y cada golpe suenan cuando los ves. En las bolas también puedes poner canciones de gym, piano clásico o tu propio audio. | From what happens in the animation: every cut and every hit sounds when you see it. With balls you can also use gym songs, classical piano or your own audio.
¿Dónde se guarda lo que hago? | Where is my work saved?
En este navegador. Si cambias de ordenador o borras sus datos, los ajustes, las favoritas y los modos que hayas eliminado vuelven al principio. | In this browser. If you switch computers or clear its data, your settings, favorites and deleted modes go back to how they were.
Va, un rebote más | Go on, one more bounce
Crear un vídeo | Make a video
otra | another
repetir | replay
pausa | pause
pantalla completa | full screen
crear vídeo | make video
Espacio | Space
Los vídeos no llevan marca de agua. | Videos have no watermark.
Simulador | Simulator
Cambiar de modo | Change mode
Otra | Another
Repetir | Replay
Pausa | Pause
Seguir | Resume
Ver | Play
Compartir | Share
Crea el vídeo de la animación que estás viendo y lo comparte | Makes a video of the animation you are watching and shares it
Animación. Pulsa para ver otra distinta. | Animation. Press for a different one.
Toca para verla con sonido | Tap to watch with sound
Cancelar | Cancel
Pantalla completa | Full screen
Salir de pantalla completa | Exit full screen
Favorita | Favorite
Velocidad de la vista previa | Preview speed
Crear vídeo | Make video
Compartir vídeo | Share video
Buscar un ajuste | Search settings
Filtrar modos | Filter modes
Editar | Edit
Listo | Done
Pulsa un modo para eliminarlo. Deja de salir también en las sorpresas. | Press a mode to delete it. It also stops showing up in surprises.
Has eliminado todos los modos de esta sección. Con Editar puedes recuperarlos. | You deleted every mode in this section. You can bring them back with Edit.
Deshacer | Undo
Todos | All
Cubos que caen | Falling cubes
Cortes y dibujos | Cuts and pictures
Sorpresa | Surprise
Elegir | Choose
Toca dos bolas de la lista para enfrentarlas. | Tap two balls in the list to make them fight.
¡A pelear! | Fight!
Las dos al azar | Two random ones
Primera bola | First ball
Segunda bola | Second ball
Una distinta en cada combate. | A different one every fight.
Al azar | Random
al azar | random
Cuando una animación te guste, pulsa la estrella que tiene al lado. Aquí la tendrás para repetirla idéntica o sacarla en vídeo. | When you like an animation, press the star next to it. You will find it here, to replay it exactly or turn it into a video.
Quitar | Remove
Añadida a tus favoritas. | Added to your favorites.
Quitada de tus favoritas. | Removed from your favorites.
Vídeo listo | Video ready
Vídeos listos | Videos ready
Descripción | Caption
se copia sola al compartir | copied for you when you share
se copia sola al elegir la red | copied for you when you pick an app
Copiar | Copy
¿No salen Instagram o TikTok? Pulsa Compartir, elige | Can’t see Instagram or TikTok? Press Share, choose
Guardar vídeo | Save Video
y abre la app desde aquí: | and open the app from here:
Descarga el vídeo, copia la descripción y abre la web para subirlo: | Downloads the video, copies the caption and opens the site to upload it:
Abre la ventana de subir con el vídeo y la descripción puestos: | Opens the upload window with the video and caption already in place:
Las tres a la vez | All three at once
Programar | Schedule
Día | Day
Hora | Time
Ya está programado | It’s already scheduled
Liberar esta hora | Free up this time
Muchas cuentas de TikTok sólo dejan programar con 10 días. Si la tuya no llega, Instagram y YouTube se programan igual y TikTok queda pendiente. | Many TikTok accounts only allow scheduling 10 days ahead. If yours stops there, Instagram and YouTube still get scheduled and TikTok stays pending.
Volver | Back
Publicar ahora | Post now
Guardar en el dispositivo | Save to this device
Elige una hora | Pick a time
Programando… | Scheduling…
En marcha… | In progress…
Sin confirmar | Not confirmed
Elige Instagram o TikTok en el menú que se abre. Si no aparecen, elige Guardar vídeo. | Choose Instagram or TikTok in the menu that opens. If they are not there, choose Save Video.
En Instagram, pulsa Publicación, arrastra ahí el vídeo desde Descargas y pega la descripción | On Instagram, press Post, drag the video in from Downloads and paste the caption
En TikTok, arrastra el vídeo desde Descargas y pega la descripción | On TikTok, drag the video in from Downloads and paste the caption
En YouTube, arrastra el vídeo desde Descargas, ponle un título y pega la descripción | On YouTube, drag the video in from Downloads, give it a title and paste the caption
Descripción copiada. Pégala donde quieras. | Caption copied. Paste it wherever you like.
Descripción copiada: en la app, mantén pulsado el hueco del texto y elige Pegar. | Caption copied: in the app, press and hold the text box and choose Paste.
El navegador no ha dejado copiar. Mantén pulsado el texto y elige Copiar. | The browser did not allow copying. Press and hold the text and choose Copy.
Este navegador no puede compartir vídeos directamente. Guárdalo y súbelo desde la app. | This browser can’t share videos directly. Save it and upload it from the app.
Se guardan juntos en un .zip. | They are saved together in a .zip.
Enviado a la app que has elegido. Si quieres la descripción, cópiala con el botón Copiar. | Sent to the app you chose. If you want the caption, use the Copy button.
El móvil no ha dejado compartir este vídeo. Guárdalo y súbelo desde la app. | Your phone did not allow sharing this video. Save it and upload it from the app.
La extensión no ha respondido. Recarga esta página y vuelve a probar, o guarda el vídeo y súbelo a mano. | The extension did not answer. Reload this page and try again, or save the video and upload it yourself.
La extensión no ha respondido. Recarga esta página y vuelve a probar. | The extension did not answer. Reload this page and try again.
Hora libre en esta página. Si el vídeo ya estaba programado, bórralo también en cada red. | That time is free on this page. If the video was already scheduled, delete it on each app too.
Preparando el vídeo… | Getting the video ready…
Descarga iniciada. Búscalo en Descargas o en Archivos. | Download started. Look for it in Downloads or in Files.
Preparando tu vídeo, de principio a fin. | Getting your video ready, start to finish.
Creando el vídeo. No salgas de esta página ni bloquees el móvil. | Making the video. Stay on this page and keep your phone unlocked.
Creando el vídeo. Puedes dejarlo trabajando. | Making the video. You can leave it working.
Este navegador no usa el formato ideal para TikTok; Chrome o Edge lo hacen mejor. | This browser does not use the ideal format for TikTok; Chrome or Edge do it better.
Ojo: este navegador no ha podido crear el sonido en el formato de Instagram y TikTok, y allí puede salir mudo. Prueba con otro navegador. | Careful: this browser could not make the sound in the format Instagram and TikTok use, so it may be silent there. Try another browser.
Este navegador no puede crear vídeos. Usa pantalla completa y graba la pantalla. | This browser can’t make videos. Go full screen and record your screen.
Grabando mientras se reproduce. No cambies de pestaña. | Recording while it plays. Don’t switch tabs.
Grabar | Record
Modo | Mode
Elegir las bolas | Choose the balls
Un modo distinto en cada clic | A different mode on every click
Física del modo | Mode settings
Todo al azar | Everything random
Dejar al azar | Leave it random
Paleta | Palette
Mis colores | My colors
Fondo | Background
Acabado de las bolas | Ball finish
Mate | Matte
Brillante | Shiny
Plano | Flat
Efectos | Effects
Estelas | Trails
Brillo | Glow
Partículas | Particles
Temblor de cámara | Camera shake
Sonido | Sound
Volumen | Volume
Instrumento | Instrument
Cajita de música | Music box
cajita | music box
Cristal | Glass
cristal | glass
Arpa | Harp
arpa | harp
Tipo de música | Type of music
Mezcla: gym, piano o rebotes al azar | Mix: gym, piano or bounces at random
Solo canciones de gym | Gym songs only
Solo piano, una pieza distinta cada vez | Piano only, a different piece each time
Solo sonidos de rebote | Bounce sounds only
Canción de gym | Gym song
Al azar: una distinta cada vez | Random: a different one each time
Tono | Pitch
Cargar una melodía MIDI | Load a MIDI melody
Usar mi propio audio | Use my own audio
Quitar mi audio | Remove my audio
Cada golpe toca | Each hit plays
Tu sonido entero | Your whole sound
El siguiente trocito | The next little piece
No he podido leer ese MIDI. Prueba con otro archivo .mid. | That MIDI could not be read. Try another .mid file.
No he podido leer ese audio. Prueba con un MP3, WAV o M4A. | That audio could not be read. Try an MP3, WAV or M4A.
Vídeo | Video
Texto en el vídeo | Text on the video
Otra frase | Another line
Duración | Length
Más de 1 min | Over 1 min
Vídeos de golpe | Videos at once
Al acabar, empezar otra sola | Start another when it ends
Idioma | Language
Idioma de la página | Page language
Volver a los ajustes de fábrica | Reset all settings
Ajustes de fábrica. | Settings reset.
Bola y muro | Ball and wall
Se multiplican | Multiplying
Llenan y revientan | Fill and burst
Ritmo y dibujo | Rhythm and drawing
Espacio y naturaleza | Space and nature
Nuevos anillos | New rings
Prensas | Presses
Mazas y rarezas | Maces and oddities
Gym: a ritmo y con drop | Gym: on beat, with a drop
Círculo | Circle
Triángulo | Triangle
Cuadrado | Square
Pentágono | Pentagon
Hexágono | Hexagon
Octógono | Octagon
Al romper | When it breaks
Confeti | Confetti
Trozos | Pieces
Onda | Wave
Todo | Everything
Velocidad de la bola | Ball speed
Tamaño de la bola | Ball size
Tamaño de las bolas | Ball size
Bolas que salen de cada una | New balls from each one
Rapidez de la prensa | Press speed
Rapidez de los golpes | Hit speed
Bolas hasta reventar | Balls before it bursts
Tamaño de la prensa | Press size
Gravedad | Gravity
Sí | Yes
Mazas de acero | Steel maces
Dos mazas dan vueltas al anillo y chocan en cada golpe. | Two maces circle the ring and clash on every beat.
Diafragma | Aperture
Seis cuchillas se cierran como el ojo de una cámara. | Six blades close like the eye of a camera.
Triple prensa | Triple press
Los lados, el techo y, en el último golpe, las tres a la vez. | The sides, the ceiling and, on the last beat, all three at once.
A compás | On beat
Cae del techo clavada al ritmo. Bola que aplasta, bola que se multiplica. | Drops from the ceiling right on the beat. Every ball it crushes multiplies.
De pared a pared | Wall to wall
Ida y vuelta a paso constante. Cada pared, un golpe de bombo. | Back and forth at a steady pace. Every wall, a kick drum.
Palmada | Clap
Dos placas que dan palmas en el centro, siempre a tiempo. | Two plates clapping in the middle, always in time.
Mordisco | Bite
Muerde desde arriba y desde abajo al compás del bajo. | Bites from above and below to the bass.
Cuatro tiempos | Four beats
Uno, dos, tres, cuatro: cada martillo tiene su golpe. | One, two, three, four: every hammer has its beat.
Martillos | Hammers
Balancín | Seesaw
Medio techo y medio suelo se turnan, uno en cada pulso. | Half the ceiling and half the floor take turns, one per beat.
Yunque | Anvil
Cuatro prensas en círculo contra un bloque que no se rompe. | Four presses in a circle against a block that won’t break.
Altavoz | Speaker
El altavoz se hincha con cada bombo y aprieta contra el aro. | The speaker swells with every kick and squeezes against the ring.
Tamaño del altavoz | Speaker size
Ecualizador | Equalizer
Las barras de sonido suben por turnos y golpean el techo. | The sound bars rise in turns and hit the ceiling.
Barras | Bars
Barra de pesas | Barbell
Arriba y abajo, repetición tras repetición, sin perder el ritmo. | Up and down, rep after rep, never missing a beat.
Tamaño de los discos | Plate size
Prensa | Press
Una prensa va de lado a lado. Bola que aplasta, bola que se duplica. | A press moves from side to side. Every ball it crushes doubles.
Prensa gigante | Giant press
Lenta, enorme y sin escapatoria. De cada bola salen tres. | Slow, huge and no way out. Each ball becomes three.
Prensa turbo | Turbo press
Pequeña y rapidísima: va y viene sin parar un segundo. | Small and super fast: back and forth without a break.
Bloque | Block
Un cuadrado cruza en diagonal y aplasta contra las cuatro paredes. | A square moves diagonally and crushes against all four walls.
Pinza | Pincer
Dos placas se cierran cada vez en un sitio distinto. | Two plates close in a different spot each time.
Martillo | Hammer
Persigue a las bolas por el techo y baja a por ellas. | Chases the balls along the ceiling and comes down on them.
Ancho del martillo | Hammer width
Disco | Disc
Un disco macizo cruza el anillo y duplica lo que aplasta contra el borde. | A solid disc crosses the ring and doubles whatever it crushes against the edge.
Tamaño del disco | Disc size
Pistones | Pistons
Salen de las dos paredes por turnos y nunca sabes cuál toca. | They shoot from both walls in turns, and you never know which is next.
Rodillo | Roller
Va y viene por el suelo. Bola que aplasta, bola que se multiplica. | Rolls back and forth along the floor. Every ball it crushes multiplies.
Tamaño del rodillo | Roller size
Vaivén | Back and forth
Varias prensas apiladas que van en sentidos contrarios. | Several stacked presses moving in opposite directions.
Teclas | Keys
Una fila de martillos que caen uno tras otro, como un piano. | A row of hammers falling one after another, like a piano.
En pedazos | To pieces
Una bola enorme que cada golpe parte en trozos más pequeños. | A huge ball that every hit splits into smaller pieces.
Tamaño del último trozo | Size of the last piece
Maza | Mace
Una bola de pinchos con cadena barre la caja de lado a lado. | A spiked ball on a chain sweeps the box from side to side.
Tamaño de la maza | Mace size
Tres mazas | Three maces
Cuelgan del mismo gancho y cada una va a su ritmo. | They hang from the same hook and each keeps its own rhythm.
Tamaño de las mazas | Mace size
Demolición | Demolition
La grúa va y viene, y su bola gigante se balancea a lo loco. | The crane comes and goes, and its giant ball swings like crazy.
Tamaño de la bola de hierro | Iron ball size
Molinillo | Pinwheel
Mazas encadenadas al centro que aplastan bolas por todo el borde. | Maces chained to the center that crush balls all around the edge.
Mazas | Maces
Mazazo | Sledgehammer
Un mazo enorme cae a un lado, luego al otro, y vuelta a empezar. | A huge mallet falls to one side, then the other, and starts again.
Tamaño del mazo | Mallet size
Sierra | Saw
Da la vuelta a la caja y corta las bolas que aplasta contra la pared. | Goes around the box and cuts the balls it crushes against the wall.
Sierras | Saws
Tamaño de la sierra | Saw size
Guantes | Gloves
Dos guantes de boxeo con muelle apuntan y sueltan el puñetazo. | Two spring-loaded boxing gloves take aim and punch.
Tamaño de los guantes | Glove size
Aletas | Flippers
Como en un pinball, pero las aletas se cierran como tijeras. | Like pinball, but the flippers close like scissors.
Largo de las aletas | Flipper length
Hélice | Propeller
Gira a ras del suelo y multiplica las bolas que aplasta contra él. | Spins close to the floor and multiplies the balls it crushes against it.
Aspas | Blades
Largo de las aspas | Blade length
Yoyó | Yo-yo
Sale disparado del centro a por una bola y vuelve por su cuerda. | Shoots out from the center after a ball and comes back on its string.
Tamaño del yoyó | Yo-yo size
Tragón | Muncher
Un bicho que muerde las bolas contra la pared y las multiplica. | A critter that bites balls against the wall and multiplies them.
Tamaño del bicho | Critter size
Serpiente | Snake
Repta detrás de las bolas y multiplica la que aplasta contra la pared. | Slithers after the balls and multiplies the ones it crushes against the wall.
Largo de la serpiente | Snake length
Túnel sin fin | Endless tunnel
Sale de un anillo y ya hay otro. La cámara se aleja y no se acaba. | Out of one ring and into another. The camera pulls back and it never ends.
Anillos | Rings
Hueco | Gap
Caja fuerte | Vault
Cada pocos golpes encaja un aro. Con todos en línea, sale disparada. | Every few hits a ring locks in. Once they all line up, it shoots out.
Cajas | Vaults
Golpes por aro | Hits per ring
Mecha | Fuse
El muro prende donde la bola golpea y se va quemando. | The wall catches fire where the ball hits, and burns away.
Muros | Walls
Rapidez del fuego | Fire speed
Asalto al núcleo | Core assault
La clásica al revés: hay que entrar y reventar el centro. | The classic in reverse: get in and blow up the center.
Escudos | Shields
Vida del núcleo | Core health
Giro de los escudos | Shield spin
Polígonos | Polygons
Enciende todos los lados y revienta. El siguiente tiene uno más. | Light up every side and it bursts. The next one has one more.
Figuras | Shapes
Golpes por lado | Hits per side
Carrera | Race
Cuatro colores, los mismos muros. Gana el primero que sale. | Four colors, the same walls. First one out wins.
Último en pie | Last one standing
La zona de pinchos gira y crece. Sólo queda una bola. | The spike zone spins and grows. Only one ball remains.
Zonas de pinchos | Spike zones
Conquista | Conquest
Cada bola pinta el anillo de su color. Sin trozo, desapareces. | Each ball paints the ring its color. Lose your piece and you are out.
Colores | Colors
Clásica | Classic
Muros con un hueco que giran. Los rebotes van trayendo más bolas, poco a poco. | Spinning walls with a gap. Bounces bring in more balls, little by little.
Giro de los muros | Wall spin
Giro del muro | Wall spin
Bolas al empezar | Balls at the start
Bolas que nacen al rebotar | Balls born from bounces
Escapa y multiplica | Escape and multiply
Cada bola que se escapa trae varias nuevas. De una a cientos. | Every ball that escapes brings several new ones. From one to hundreds.
Bolas nuevas por escape | New balls per escape
Máximo de bolas | Maximum balls
Acumula | Pile-up
Si no escapa a tiempo se congela y estorba a la siguiente. | If it does not escape in time it freezes and gets in the way of the next one.
Tiempo antes de congelarse | Time before it freezes
Crece | Growing
Engorda en cada rebote y deja un tubo de aros hasta llenarlo todo. | It gets bigger with every bounce and leaves a tube of rings until it fills everything.
Cuánto engorda | Growth per bounce
Grosor del trazo | Line thickness
Líneas | Lines
Cada punto de rebote queda atado a la bola por una línea. | Every bounce point stays tied to the ball by a line.
Pinta | Paint
La bola va dejando pintura hasta cubrir el círculo entero. | The ball leaves paint behind until the whole circle is covered.
Cambio de color | Color change
Dianas | Targets
Hay que encender cada tramo del muro. Cada ronda va más rápida. | Every section of the wall has to light up. Each round is faster.
Rondas | Rounds
Grietas | Cracks
Los muros se agrietan golpe a golpe hasta que revientan. | The walls crack hit by hit until they burst.
Golpes que aguanta | Hits it can take
Color con color | Color match
Un tramo sólo se rompe si la bola lleva su mismo color. | A section only breaks if the ball has the same color.
Portales | Portals
Entra por un color, sale por su gemelo y a veces se duplica. | In through one color, out through its twin, and sometimes it doubles.
Parejas de portales | Portal pairs
Multiplica | Multiply
Cada golpe con la pared crea otra bola, hasta que revienta. | Every hit on the wall makes another ball, until it bursts.
Recipiente | Container
Tamaño final de las bolas | Final ball size
Fuga de anillos | Ring escape
Al salir de un anillo se rompe y nacen más bolas dentro. | Leaving a ring breaks it, and more balls are born inside.
Muralla | Rampart
Aros de ladrillos que giran. Cada pocos rotos sale otra bola. | Spinning rings of bricks. Every few broken, another ball comes out.
Capas | Layers
Ladrillos por bola nueva | Bricks per new ball
Una célula se divide y se divide hasta ocuparlo todo. | A cell divides and divides until it fills everything.
Células | Cells
Placa | Dish
Pantalla | Screen
Redonda | Round
Cascada | Waterfall
Cada puerta que cruzan las multiplica, y la cámara baja con ellas. | Every gate they cross multiplies them, and the camera goes down with them.
Puertas | Gates
Fisión | Fission
Las bolas rebotan libres. Cada núcleo que tocan se rompe y suelta más. | The balls bounce freely. Every nucleus they touch breaks and releases more.
Cantidad de núcleos | Number of nuclei
Bandada | Flock
Una luz se duplica hasta ser un enjambre que baila. | One light doubles until it is a dancing swarm.
Tamaño del enjambre | Swarm size
Fusión | Fusion
Dos iguales se unen en una mayor, hasta quedar una gigante. | Two equal balls join into a bigger one, until a giant is left.
Bolas que salen | Balls released
Tamaño | Size
Torre | Tower
La bola va y viene contra discos de cristal. En cada golpe rompe más. | The ball goes back and forth against glass discs. Every hit breaks more.
Subida | Growth
Suave | Gentle
Doble | Double
Dibujo del disco | Disc pattern
Liso | Plain
Red elástica | Elastic net
Las bolas rebotan dentro de una goma que cede y cede, hasta partirse. | The balls bounce inside a rubber band that stretches and stretches until it snaps.
Dominó | Dominoes
Una ola de fichas que se acelera y descubre los colores. | A wave of tiles that speeds up and reveals the colors.
Recorrido | Path
Espiral | Spiral
Columnas | Columns
Gelatina | Jelly
Cuerpos blandos que flotan, chocan y llenan el recipiente. | Soft bodies that float, collide and fill the container.
Forma | Shape
Redondas | Round
Cubos | Cubes
Mezcla | Mix
Cantidad | Amount
Líquido | Liquid
Chorros de colores que flotan, rebotan y lo van llenando. | Jets of color that float, bounce and slowly fill it up.
Obstáculos | Obstacles
Uno | One
Dos | Two
Tres | Three
Muchos | Many
Ninguno | None
Chorros | Jets
Arena | Sand
Granos que rebotan y se pegan en capas, hasta que todo revienta. | Grains that bounce and stick in layers until it all bursts.
Bola | Ball
Clavos | Pegs
Rampas | Ramps
Tejados | Roofs
Rebotan libres entre clavos y van formando una campana perfecta. | They bounce freely between pegs and slowly form a perfect bell curve.
Color por | Color by
Columna | Column
Orden | Order
Altura | Height
Montañas | Peaks
Una | One
Burbujas | Bubbles
Se inflan hasta encajar y luego explotan en cadena. | They inflate until they fit, then pop in a chain.
Silueta | Outline
Corazón | Heart
Estrella | Star
Gota | Drop
Luna | Moon
Árbol | Tree
Flor | Flower
Cuadro | Square
Giro | Spin
Imán | Magnet
Recoge todos los puntos hasta formar una esfera. | Picks up every dot until it forms a sphere.
Velocidad | Speed
Por altura | By height
Hueco oval | Oval hole
Por giro | By spin
Melodía | Melody
Rebota al ritmo por un túnel. Al final se ve la figura completa. | Bounces to the beat through a tunnel. At the end you see the full shape.
Figura final | Final shape
Ritmos | Rhythms
Cada bola lleva su compás y acaban golpeando todas a la vez. | Each ball keeps its own time, and they end up hitting all at once.
Círculos | Circles
Arcos | Arcs
Botes | Bounces
Hilos | Threads
Una estrella de hilos que se cierra exacta en el último rebote. | A star of threads that closes exactly on the last bounce.
Rebotes | Bounces
Pliegues | Folds
Aros que giran en 3D uno tras otro con cada golpe. | Rings that turn in 3D one after another with every hit.
Aros | Rings
Olas | Waves
Cientos de esferas que ondulan con cada impacto. | Hundreds of spheres that ripple with every impact.
Dibujo | Pattern
Panal | Honeycomb
Girasol | Sunflower
Simetría | Symmetry
Pinceladas que rebotan reflejadas como en un caleidoscopio. | Brush strokes that bounce, mirrored like in a kaleidoscope.
Reflejo | Mirror
Espirógrafo | Spirograph
Engranajes que trazan flores y las cierran perfectas. | Gears that draw flowers and close them perfectly.
Flores | Flowers
Colores revueltos que acaban en un degradado perfecto. | Jumbled colors that end up as a perfect gradient.
Rueda | Wheel
Estallido | Burst
Pirámide | Pyramid
Método | Method
Rápido | Quick
Montículo | Heap
Saltos | Shell
Por cifras | Radix
Peine | Comb
Bolas del caos | Chaos balls
Cientos de bolas casi iguales se separan rebote a rebote y el tiempo retrocede. | Hundreds of nearly identical balls drift apart bounce by bounce, then time rewinds.
Rebobina a los | Rewinds at
Una estrella traga materia, colapsa y estalla en galaxia. | A star swallows matter, collapses and explodes into a galaxy.
Corrientes | Streams
Brazos de la galaxia | Galaxy arms
Copo de nieve | Snowflake
Un cristal de seis brazos que nunca sale igual. | A six-armed crystal that is never the same twice.
Tipo | Type
Ramas finas | Fine branches
Helecho | Fern
Denso | Dense
Territorio | Territory
Cada color conquista casillas hasta que uno lo cubre todo. | Each color conquers tiles until one covers everything.
Casillas por fila | Tiles per row
Casillas | Tiles
Redondeadas | Rounded
Cuadradas | Square
Puntos | Dots
Textura | Texture
Nieve | Snow
Tiza | Chalk
Rapidez | Speed
Arena cinética | Kinetic sand
Prueba | Test lab
Lluvia sobre el panal | Honeycomb rain
Bloques de miles de piezas brillantes caen sobre una reja y se cuelan por los huecos, en bucle. | Blocks made of thousands of glossy pieces drop onto a grid and pour through the holes, on a loop.
De 1 a 15.000 cubos | From 1 to 15,000 cubes
No cabe en el vaso | It won't fit in the glass
Un bloque intenta entrar en un vaso de cristal. Entero no cabe; en 8.000 cubitos se vierte como el agua y lo llena. | A block tries to get into a glass. Whole, it won't fit; as 8,000 little cubes it pours like water and fills it.
Bola contra bloque | Ball vs block
La misma bola cae sobre el mismo bloque. Entero ni se inmuta; en 15.000 cubitos salpica como el agua. | The same ball drops on the same block. Whole, it doesn't flinch; as 15,000 little cubes it splashes like water.
De líquido a sólido | From liquid to solid
De sólido a líquido | From solid to liquid
Un personaje hecho de miles de piezas cae una y otra vez. Al 5 % se derrite como la miel y al 100 % se monta y aguanta entero. También al revés. | A character made of thousands of bricks drops again and again. At 5% it melts like honey; at 100% it builds itself and stays whole. Also in reverse.
Personaje | Character
Sentido | Direction
Chico con cascos | Boy with headphones
Pirata | Pirate
Cocinera pulpo | Octopus cook
Tiburón grumete | Shark deckhand
Loro artillero | Cannon parrot
Espantapájaros | Scarecrow
Guerrero | Warrior
Espadachina | Swordswoman
Samurái | Samurai
Mago | Wizard
Chica zorro | Fox girl
Ninja | Ninja
Robot gigante | Giant robot
Robot | Robot
Minero | Miner
Astronauta | Astronaut
Unicornio | Unicorn
Monstruo | Monster
Cactus | Cactus
Trofeo | Trophy
Corona | Crown
Velero | Sailboat
Avión | Plane
Tren | Train
Globo | Hot air balloon
Casa | House
Calabaza | Pumpkin
Ballena | Whale
Tortuga | Turtle
Pulpo | Octopus
Caracol | Snail
Abeja | Bee
Piña | Pineapple
Donut | Donut
Taza | Mug
Guitarra | Guitar
Balón | Ball
Rey de ajedrez | Chess king
Ovni | UFO
Tetera | Teapot
Palmera | Palm tree
Elefante | Elephant
Jirafa | Giraffe
Cámara | Camera
Búho | Owl
Rana | Frog
Mariquita | Ladybug
Magdalena | Cupcake
Pizza | Pizza
Zanahoria | Carrot
Llave | Key
Ancla | Anchor
Doblar materiales | Bending materials
Una manivela enrolla tiras de materiales reales, de blando a duro. La seda se pliega, el cobre se queda doblado y el cristal se rompe. | A crank winds up strips of realistic materials, from soft to hard. Silk folds, copper stays bent and glass breaks.
Materiales | Materials
Solo blandos | Soft only
Solo duros | Hard only
De bloque a figura | From block to figure
Figura | Figure
Empieza siendo un solo cubo. Con cada caída tiene más y más pequeños, hasta que miles de ellos forman una figura perfecta y se deshace. Hay 60 figuras. | It starts as a single cube. Every drop has more, smaller cubes, until thousands of them build a perfect figure and it falls apart. 60 figures to pick from.
Rodillos | Rollers
Cuatro | Four
El mismo bloque cae una y otra vez, cada vez en trozos más pequeños, hasta que se mueve como si fuera agua. | The same block drops again and again, in smaller and smaller bits, until it moves like water.
De duro a blando | From hard to soft
Una gominola baja cinco veces por el mismo recorrido, cada vez más blanda y cada vez más lejos. Al 100 % se escurre hasta abajo, se derrite y vuelve a su forma. | A gummy goes down the same course five times, softer and further every time. At 100% it oozes all the way down, melts and gets its shape back.
Circuito | Course
Encaje exacto | Exact fit
El aro que se enrosca | The screwing ring
Un aro de aspas cae sobre una torre de aspas retorcidas que no para de girar. Si se desvía unos grados, rebota y vuelca; a 0°, baja dando vueltas hasta el fondo. | A ring of blades drops onto a tower of twisted fins that never stops spinning. A few degrees off and it bounces and tips over; at 0°, it spins all the way down.
El bloque abierto | The open block
Una pieza retorcida cae en un bloque abierto por delante, así se ve cómo entra. Falla y falla hasta que al 100 % baja girando, el bloque se cierra y queda todo de una pieza. | A twisted piece drops into a block that is open at the front, so you can see it go in. It misses again and again until, at 100%, it spins down, the block closes and it all becomes one piece.
Todas a la vez | All at once
Una chapa con un hueco para cada figura cae sobre varias columnas distintas. O entran todas o no entra ninguna: rebota y vuelca hasta que al 100 % baja de un tirón. | A plate with one hole for each shape drops onto several different columns. Either they all go in or none does: it bounces and tips over until, at 100%, it slides all the way down.
Los discos que giran | The spinning discs
Una pieza cae sobre una pila de discos de cristal que giran cada uno a su aire. Falla y falla hasta que los huecos se alinean uno tras otro y baja por todos. | A piece drops onto a stack of glass discs, each spinning its own way. It misses again and again until the holes line up one after another and it slides through them all.
Alturas | Heights
Cúpula | Dome
Valle | Valley
Chapa | Plate
Discos | Discs
Aro | Ring
Bala | Bullet
Peonza | Spinning top
Aguja | Needle
Ondas | Waves
Plato | Dish
Rombo | Diamond shape
Carrete | Spool
Campana | Bell
Trébol | Clover
Cuatro hojas | Four leaves
Engranaje | Gear
Molinillo | Pinwheel
Ese | S-shape
Ameba | Amoeba
Redondo | Round
Cojín | Cushion
¿Encaja el mármol? | Will the marble fit?
Media figura de mármol cae sobre su otra mitad, que no para de girar. Si no llega clavada, rebota y sale rodando; al 100 %, se cuelan una en la otra y queda una sola figura. Hay 104 figuras, muchas abstractas, y 12 formas de encajar; en algunas, la pieza entra girando como un tornillo. | Half a marble figure drops onto its other half, which never stops spinning. If it is not spot on, it bounces and rolls away; at 100%, they slide into each other and become one single figure. 104 figures, many of them abstract, and 12 ways to fit; in some, the piece spins in like a screw.
Sencillas | Simple
Complejas | Complex
De 1 cara a seda | From 1 face to silk
La misma sábana cae sobre el mismo objeto: primero es una tabla de una sola cara y, con cada caída, tiene más, hasta que cae como la seda. | The same sheet drops on the same object: first it is a board with a single face and, with every drop, it has more, until it falls like silk.
Rosquilla | Donut
Por el tubo | Down the tube
Una barra tiene que bajar por un tubo de cristal en espiral y colarse por el agujero. Dura no entra; blanda, se desliza hasta el fondo. | A bar has to go down a spiral glass tube and slip into the hole. Hard, it won't fit; soft, it slides all the way down.
Canal curvo | Winding channel
Una cápsula intenta atravesar un canal curvo tallado en un bloque, cada vez más blanda, hasta que lo recorre entero. | A capsule tries to get through a curved channel carved in a block, softer each time, until it makes it all the way.
Una pieza abstracta llena de láminas, anillos o púas cae girando sobre su pareja, que tampoco para. Si llega torcida, rebota; al 100 %, se cruzan sin rozarse. Hay 17 piezas, y tres entran como un tornillo. | An abstract piece full of fins, rings or spikes spins as it drops onto its match, which never stops either. Off by a little, it bounces away; at 100%, they slide into each other without touching. 17 pieces, and three of them go in like a screw.
Cápsulas que se cruzan | Interlocking capsules
Rueda de arcos | Wheel of arcs
Bola de púas | Spiked ball
Turbina | Turbine
Pieza | Piece
Bola de láminas | Slatted ball
Abstractas | Abstract
Forma de encajar | Way to fit
Láminas | Fins
Zigzag | Zigzag
Porciones | Slices
Remolino | Swirl
Rizos | Curls
Tornillo | Screw
Broca | Drill bit
Rosca | Thread
Cuadrados | Squares
Estrellas | Stars
Pétalos | Petals
Rayos | Lightning
Trenza | Braid
Cuadrados girados | Twisted squares
Laberinto | Maze
Cruz | Cross
Tres embudos | Three funnels
Una gominola tiene que colarse por tres embudos de cristal, cada uno más estrecho. Cada vez llega más lejos, hasta que llena el vaso justo al ras. | A gummy has to squeeze through three glass funnels, each one narrower. It gets further every time, until it fills the glass right to the rim.
La prensa blanda | The soft press
La misma prensa aplasta el mismo objeto con la misma fuerza: duro ni se inmuta, blando queda como una tortita y se recupera. | The same press squeezes the same object with the same force: when hard it doesn't flinch, when soft it goes flat as a pancake and springs back.
Tarro de gelatinas | Jelly jar
Gelatinas de colores caen una a una y se van apretando hasta llenar un tarro de cristal. | Colourful jellies drop one by one and squeeze together until they fill a glass jar.
Dados | Dice
Objeto | Object
Cubo | Cube
Metal | Metal
Piezas | Pieces
Barritas en panal | Rods in honeycomb
Barritas en cuadros | Rods in squares
Bolas en triángulos | Balls in triangles
Bolas en cuadros | Balls in squares
Bolas en panal | Balls in honeycomb
Dados en panal | Dice in honeycomb
Cae sobre | Drops onto
Sitio | Place
Lago con globos | Balloon lake
Entre nubes | Above the clouds
Patio de arcos | Arches courtyard
Neones | Neon lights
Lago de montaña | Mountain lake
Aurora boreal | Northern lights
Cerezos en flor | Cherry blossoms
Teatro | Velvet theater
Cono | Cone
Escalera | Stairs
Pasa por | Goes through
Clavijas | Pegs
Material | Material
Oro | Gold
Cromo | Chrome
Cobre | Copper
Laca | Lacquer
No he podido cargar esta animación. Comprueba la conexión y pulsa Repetir. | Could not load this animation. Check your connection and press Replay.
Cubos de arena que se parten en capas y en tiras, giran y caen hechos miles de cubitos bajo el cuchillo. | Sand cubes split into layers and strips, turn, and fall as thousands of tiny cubes under the knife.
Trozos por lado | Pieces per side
Bloque por la reja | Block through the grid
Un bloque pasa por rejas cada vez más finas y cae hecho cubitos. | A block goes through finer and finer grids and falls as tiny cubes.
Dibujo vivo | Living picture
Un bloque de arena con un dibujo dentro que se mueve con cada corte. | A block of sand with a picture inside that moves with every slice.
Cara | Face
Día y noche | Day and night
Pollito | Chick
Noche | Night
Galletas de arena | Sand cookies
La arena sale por moldes con forma y la cuchilla va cortando galletas. | Sand comes out through shaped molds and the blade slices cookies.
Lluvia de cubos | Cube rain
Una prensa empuja bloques por una reja y los cubitos van llenando la caja. | A press pushes blocks through a grid and the tiny cubes fill the box.
Mil cortes | A thousand cuts
Quince bloques de arena que se parten una y otra vez hasta ser 3.840 cubitos. Al final, una bola de acero. | Fifteen blocks of sand split again and again into 3,840 tiny cubes. At the end, a steel ball.
Rodillo de cuchillas | Blade roller
Bandejas con cada vez más bloques: los rodillos dan cientos de cortes y todo cae a la caja. | Trays with more and more blocks: the rollers make hundreds of cuts and it all falls into the box.
Quitanieves | Snowplow
Una pala quita la nieve pasada a pasada y debajo aparece un dibujo. | A blade clears the snow pass by pass and a picture appears underneath.
Jardín de arena | Sand garden
Unas bolas de acero dibujan surcos perfectos en una bandeja redonda de arena o de nieve. | Steel balls draw perfect grooves in a round tray of sand or snow.
Peine de capas | Layer comb
Un peine raspa un bloque de capas y saca los colores de dentro, hasta dejar pirámides. | A comb scrapes a layered block and brings out the colors inside, until only pyramids are left.
Cuadro de arena | Sand picture
La arena de colores cae por un embudo y va formando dunas dentro de un marco. | Colored sand falls through a funnel and builds dunes inside a frame.
Apisonadora | Steamroller
Un rodillo de acero aplasta filas de bolas de nieve, tizas o bloques de arena. | A steel roller crushes rows of snowballs, chalk or sand blocks.
Bloques | Blocks
Barritas | Sticks
Fábrica de dados | Dice factory
Una cinta que no para: los discos y las cuchillas hacen dados de arena y la caja se llena por capas. | A belt that never stops: discs and blades make sand dice and the box fills up in layers.
Cascada de cubos | Cube waterfall
Una barra de arena cortada sin parar, y los cubitos bajan por rampas hasta llenar la caja. | A bar of sand cut nonstop, with tiny cubes sliding down ramps until the box is full.
Tarros de colores | Color jars
Bloques de colores hechos cubitos, y cada color llena su tarro de cristal. | Colored blocks turned into tiny cubes, and each color fills its own glass jar.
Torre de cristal | Glass tower
Cuatro guillotinas se turnan y una torre de cristal se va llenando a rayas. | Four guillotines take turns and a glass tower fills up in stripes.
Doble cascada | Double waterfall
Dos guillotinas se turnan sin parar y los dos chorros de cubitos se cruzan hasta llenar la caja. | Two guillotines take turns nonstop and two streams of tiny cubes cross until the box is full.
Cuatro guillotinas | Four guillotines
Cuatro barras cortadas de dos en dos, sin parar, y un tanque que se llena de montañas de cubos. | Four bars cut two at a time, nonstop, and a tank that fills with mountains of cubes.
Lluvia de palitos | Through the pegs
Un bloque enorme rebanado de lado a lado y miles de cubitos cayendo entre los palitos. | A huge block sliced from side to side and thousands of tiny cubes falling through the pegs.
Tobogán de caracol | Spiral slide
Los cubitos recién cortados bajan dando vueltas y llenan una torre de cristal. | Freshly cut cubes spiral down and fill a glass tower.
Molinos de arena | Sand wheels
Dos ruedas de palas recogen los cubitos, los vuelcan de una a otra y llenan la caja. | Two paddle wheels catch the cubes, tip them from one to the other and fill the box.
Reloj de arena | Hourglass
Tres guillotinas llenan el cristal por capas. Se abre el cuello y cae todo. | Three guillotines fill the glass in layers. The neck opens and everything falls.
Fuente de cubos | Cube fountain
Los cubitos rebosan de plato en plato, como en una fuente, hasta llenar el tanque. | Cubes spill from dish to dish, like a fountain, until the tank is full.
Torre de trampillas | Trapdoor tower
Una hoja ancha corta filas enteras y cada color va bajando de piso en piso. | One wide blade cuts whole rows and each color drops floor by floor.
Fruta a cubitos | Fruit in cubes
Sandías, kiwis, naranjas o aguacates hechos de cubitos: el cuchillo los rebana y se ve lo que tienen dentro. | Watermelons, kiwis, oranges or avocados made of tiny cubes: the knife slices them and shows what is inside.
Qué se corta | What gets cut
Sandía | Watermelon
Cítricos | Citrus
Aguacate | Avocado
Fruta del dragón | Dragon fruit
Fresa | Strawberry
Coco | Coconut
Comida a cubitos | Food in cubes
Hamburguesas, sushi, tartas o dónuts de cubitos que se cortan capa a capa. | Burgers, sushi, cakes or donuts made of tiny cubes, sliced layer by layer.
Hamburguesa | Burger
Tarta | Cake
Dónuts | Donuts
Perrito | Hot dog
Huevo | Egg
¿Qué hay dentro? | What's inside?
Un planeta, una geoda, un regalo o un cofre: un alambre los rebana y va saliendo lo que esconden. | A planet, a geode, a gift or a chest: a wire slices them and what they hide comes out.
Planeta | Planet
Geoda | Geode
Caramelo | Candy
Regalo | Gift
Volcán | Volcano
Luna de queso | Cheese moon
Cofre del tesoro | Treasure chest
Rondas de cortes | Rounds of cuts
El mismo bloque en cinco rondas de 3, 9, 18, 27 y 39 cortes: de 8 cubos enormes a 2.744 diminutos. | The same block in five rounds of 3, 9, 18, 27 and 39 cuts: from 8 huge cubes to 2,744 tiny ones.
Vaso de capas | Layered glass
Los cubitos llenan un vaso de cristal y un mazo de madera los aplasta: quedan capas de arena de colores. | Tiny cubes fill a glass and a wooden tamper crushes them into layers of colored sand.
Columna pelada | Peeled column
Un anillo de cuchillas pela una columna de cubitos, y debajo de cada capa hay otro dibujo. | A ring of blades peels a column of tiny cubes, and there is another pattern under every layer.
Dibujo escondido | Hidden picture
Un cuadro hecho de cubitos: la cuchilla se lleva una capa entera y va apareciendo el dibujo siguiente. | A picture made of tiny cubes: the blade takes a whole layer and the next picture appears.
¿Qué color gana? | Which color wins?
Cinco colores llenan cinco tubos a base de cortes. Se van adelantando y el primero que llega a la meta se lleva la corona. | Five colors fill five tubes, cut by cut. They keep overtaking each other and the first to reach the finish line gets the crown.
Quién gana | Who wins
Rojo | Red
Naranja | Orange
Amarillo | Yellow
Verde | Green
Azul | Blue
Morado | Purple
Rosa | Pink
Blanco | White
Negro | Black
Vaso con forma | Shaped glass
Un corazón, un conejo o un cactus de cristal que se llena de cubitos por capas, hasta el último rincón. | A glass heart, bunny or cactus that fills up with tiny cubes in layers, right into the last corner.
Conejo | Bunny
Oso | Bear
Hucha | Piggy bank
Mariposa | Butterfly
Helado | Ice cream
Muñeco de nieve | Snowman
Mando | Game controller
Seta | Mushroom
Bombilla | Light bulb
Encaje perfecto | Perfect fit
Piezas de arena que caen y encajan sin dejar un hueco; la pared baja por una reja y sale hecha cubitos. | Sand pieces drop and fit together without a single gap; the wall sinks through a grid and comes out as tiny cubes.
Cine de cubitos | Cube cinema
Una pantalla hecha de cubitos: con cada corte cambia el dibujo y se mueve como en una película. | A screen made of tiny cubes: every cut changes the picture, so it moves like a film.
Qué se mueve | What moves
Pez | Fish
Medusa | Jellyfish
Ojo | Eye
Gato | Cat
Vela | Candle
Sol | Sun
Pelotas | Balls
Un pato, un robot o un dinosaurio de cubitos caen entre dos rodillos de dientes: se agrietan, se desmoronan y llueven como arena. | A duck, a robot or a dinosaur made of tiny cubes drops between two toothed rollers: it cracks, crumbles and rains down like sand.
Qué se tritura | What gets shredded
Pato | Duck
Osito | Gummy bear
Cohete | Rocket
Coche | Car
Dado | Dice
Pingüino | Penguin
Dinosaurio | Dinosaur
A cucharadas | Scoop by scoop
Dos cucharas de helado vacían dos bloques lisos: cavan, se llenan de arena y la vuelcan en el tanque. | Two ice cream scoops empty two smooth blocks: they dig in, fill up with sand and tip it into the tank.
Hélice de formas | Shape propeller
Una hélice va cortando corazones, estrellas y caritas que asoman por un plato y cambian de color en cada vuelta. | A propeller slices hearts, stars and smileys as they push out of a plate, with a new color every time it passes.
Carita | Smiley
Diamante | Diamond
Manzana | Apple
Bola de demolición | Wrecking ball
Una bola de acero derriba una torre de animales, un edificio, un castillo o un faro, piso a piso. | A steel ball knocks down a tower of animals, a building, a castle or a lighthouse, floor by floor.
Qué se derriba | What gets smashed
Animales | Animals
Clásicas | Classic
Objetos | Objects
Naturaleza | Nature
Edificio | Building
Castillo | Castle
Faro | Lighthouse
Péndulo gigante | Giant pendulum
Una media luna de acero va y viene, y en cada pasada se lleva una rodaja entera del bloque. | A steel half-moon swings back and forth, taking a whole slice of the block with every pass.
Rueda de bloques | Block wheel
Seis bloques giran en una rueda y en cada vuelta la cuchilla les quita una capa de otro color. | Six blocks spin on a wheel, and on every turn the blade shaves off a layer of another color.
Diafragma | Camera shutter
Una barra redonda sale por un objetivo de cámara: las hojas se cierran y cada rodaja cae hecha cubitos. | A round bar comes out of a camera lens: the blades close and every slice falls as little cubes.
Tijeras gigantes | Giant scissors
Unas tijeras enormes cortan una barra de arena, tijeretazo a tijeretazo, hasta llenar el tanque. | Huge scissors cut a bar of sand, snip by snip, until the tank is full.
Cubo de colores | Color cube
Un cubo gira sus caras hasta que cada una queda de un color, y entonces baja por una reja y se deshace en cubitos. | A cube turns its faces until each one is a single color, then goes down through a grid and falls apart into little cubes.
Forma de la caja | Box shape
Cuadrada | Square
Vida de cada bola | Health of each ball
Rapidez de las bolas | Ball speed
Dos bolas, dos poderes y una sola ganadora. | Two balls, two powers and only one winner.
Espada | Sword
Cada corte pega más fuerte que el anterior. | Every cut hits harder than the last.
Daga | Dagger
Corta y poco dañina, pero gira más rápido con cada golpe. | Short and not very harmful, but it spins faster with every hit.
Lanza | Spear
Su lanza se alarga con cada golpe que da. | Its spear gets longer with every hit it lands.
Hacha | Axe
Lenta y pesada. Su tercer golpe es siempre crítico. | Slow and heavy. Its third hit is always critical.
Guadaña | Scythe
Envenena. El veneno se acumula y no se va nunca. | Poisons. The poison builds up and never goes away.
Cuchillas | Blades
Dos hojas opuestas: siempre hay una cerca. | Two opposite blades: one is always close.
Deja aturdida a la rival, cada vez más tiempo. | Stuns its rival, for longer each time.
Escudo | Shield
Bloquea, devuelve los disparos y embiste. El escudo crece. | Blocks, sends shots back and charges. The shield grows.
Arco | Bow
Cada dos flechas que aciertan, dispara una más. | For every two arrows that land, it shoots one more.
Sus estrellas rebotan en las paredes, cada vez más veces. | Its stars bounce off the walls, more times each round.
Láser | Laser
Carga, apunta y suelta un rayo que cruza la caja. | Charges, aims and fires a beam across the box.
Bombardera | Bomber
Lanza bombas con mecha. Cada explosión es más grande. | Throws bombs with a fuse. Every explosion is bigger.
Escopeta | Shotgun
De cerca destroza. El retroceso la manda hacia atrás. | Devastating up close. The recoil sends it flying back.
Misil | Missile
Sus cohetes persiguen a la rival hasta alcanzarla. | Its rockets chase the rival until they reach it.
Torretas | Turrets
Planta hasta tres torretas que disparan solas. | Plants up to three turrets that fire on their own.
Rayo | Lightning
Suelta descargas al acercarse. Si tarda, se carga más. | Zaps when it gets close. The longer it waits, the more it charges.
Hielo | Ice
Enfría a la rival con carámbanos hasta congelarla entera. | Chills its rival with icicles until it freezes solid.
Fuego | Fire
Escupe bolas de fuego que queman. Cada vez salen más. | Spits burning fireballs. More come out each time.
Boxeadora | Boxer
Acelera con cada pared que toca. A más velocidad, más daño. | Speeds up with every wall it touches. More speed, more damage.
Vampira | Vampire
Muerde y se queda con la vida que quita. | Bites and keeps the health it takes.
Pinchos | Spikes
Cada golpe que recibe le afila más las púas. | Every hit it takes sharpens its spikes.
Saca copias pequeñas que atacan por su cuenta. | Makes small copies that attack on their own.
Agujero negro | Black hole
Abre agujeros que se tragan a la rival. | Opens holes that swallow its rival.
Fantasma | Ghost
Desaparece, no se le puede dar, y aparece por la espalda. | Vanishes, can’t be hit, and reappears from behind.
Le orbitan sierras. Cada cuatro cortes gana otra. | Saws orbit around it. Every four cuts it gains another.
Bumerán | Boomerang
Va, vuelve y crece cada vez que acierta. | Goes, comes back and grows every time it hits.
Araña | Spider
Teje telarañas que frenan. En ellas muerde el doble. | Weaves webs that slow you down. On them it bites twice as hard.
Reloj | Clock
Para el tiempo y aprovecha para embestir. | Stops time and uses it to charge.
Gancho | Hook
Engancha a la rival, tira de ella y la estampa. | Hooks its rival, pulls it in and slams it.
Gigante | Giant
Crece con cada pared que toca y aplasta con su peso. | Grows with every wall it touches and crushes with its weight.
Himno de la alegría · Beethoven | Ode to Joy · Beethoven
Para Elisa · Beethoven | Für Elise · Beethoven
En la gruta del rey de la montaña · Grieg | In the Hall of the Mountain King · Grieg
Marcha turca · Mozart | Turkish March · Mozart
Canon en re · Pachelbel | Canon in D · Pachelbel
La primavera · Vivaldi | Spring · Vivaldi
Pequeña serenata nocturna · Mozart | Eine kleine Nachtmusik · Mozart
Guillermo Tell · Rossini | William Tell · Rossini
El lago de los cisnes · Chaikovski | Swan Lake · Tchaikovsky
Estrellita · popular | Twinkle, Twinkle · traditional
Noche de paz · Gruber | Silent Night · Gruber
Claro de luna · Beethoven | Moonlight Sonata · Beethoven
Nocturno op. 9 n.º 2 · Chopin | Nocturne Op. 9 No. 2 · Chopin
Gymnopédie n.º 1 · Satie | Gymnopédie No. 1 · Satie
Preludio en do · Bach | Prelude in C · Bach
Minueto en sol · Petzold | Minuet in G · Petzold
Sonata fácil · Mozart | Sonata facile · Mozart
Canción de cuna · Brahms | Lullaby · Brahms
La mañana · Grieg | Morning Mood · Grieg
Quinta sinfonía · Beethoven | Fifth Symphony · Beethoven
Tocata y fuga en re menor · Bach | Toccata and Fugue in D minor · Bach
Jesús, alegría de los hombres · Bach | Jesu, Joy of Man’s Desiring · Bach
Suite para chelo n.º 1 · Bach | Cello Suite No. 1 · Bach
Preludio en do menor · Bach | Prelude in C minor · Bach
Pequeña fuga en sol menor · Bach | Little Fugue in G minor · Bach
Fuga en do menor · Bach | Fugue in C minor · Bach
Bourrée en mi menor · Bach | Bourrée in E minor · Bach
Invención n.º 1 · Bach | Invention No. 1 · Bach
Invención n.º 4 · Bach | Invention No. 4 · Bach
Sinfonía n.º 40 · Mozart | Symphony No. 40 · Mozart
Sonata en la · Mozart | Sonata in A · Mozart
Sinfonía Sorpresa · Haydn | Surprise Symphony · Haydn
Arabesca · Burgmüller | Arabesque · Burgmüller
Ensueño · Schumann | Träumerei · Schumann
Danza del Hada de Azúcar · Chaikovski | Dance of the Sugar Plum Fairy · Tchaikovsky
Sinfonía del Nuevo Mundo · Dvořák | New World Symphony · Dvořák
El Danubio azul · Strauss | The Blue Danube · Strauss
Coro nupcial · Wagner | Bridal Chorus · Wagner
La cabalgata de las valquirias · Wagner | Ride of the Valkyries · Wagner
El vuelo del moscardón · Rimski-Kórsakov | Flight of the Bumblebee · Rimsky-Korsakov
Cuadros de una exposición · Músorgski | Pictures at an Exhibition · Mussorgsky
El Moldava · Smetana | The Moldau · Smetana
Greensleeves · popular inglesa | Greensleeves · English traditional
Scarborough Fair · popular inglesa | Scarborough Fair · English traditional
Amazing Grace · popular | Amazing Grace · traditional
Auld Lang Syne · popular escocesa | Auld Lang Syne · Scottish traditional
Aire de Londonderry · popular irlandesa | Londonderry Air · Irish traditional
Sakura · popular japonesa | Sakura · Japanese traditional
When the Saints Go Marching In · popular | When the Saints Go Marching In · traditional
Drunken Sailor · popular marinera | Drunken Sailor · sea shanty
Adrenalina | Adrenaline
Última repetición | Last rep
Sprint final | Final sprint
Bestia | Beast
Kilómetro 42 | Mile 26
Hierro | Iron
Imparable | Unstoppable
Sin excusas | No excuses
La cima | The summit
Modo bestia | Beast mode
Garaje | Garage
Medianoche | Midnight
Derrape | Drift
Colmillo | Fang
Sombra | Shadow
Noche de hierro | Iron night
Titán | Titan
Récord personal | Personal best
Invencible | Invincible
Coliseo | Colosseum
Búnker | Bunker
Máquina | Machine
Turbina | Turbine
Acero | Steel
Horizonte | Horizon
Amanecer | Sunrise
Segundo aire | Second wind
Vértigo | Vertigo
Hipnosis | Hypnosis
Calentamiento | Warm-up
Sudor | Sweat
Potencia | Power
Voltaje | Voltage
Avispero | Hornet nest
Revolución | Revolution
Estampida | Stampede
Estadio | Stadium
Gladiador | Gladiator
Trituradora | Shredder
Zona cero | Ground zero
Rabia | Rage
Hormigonera | Concrete mixer
Sin piedad | No mercy
Taladro | Drill
Catacumba | Catacomb
`;
const { L, tr, idioma, ponIdioma } = (() => {
  const EN = new Map(DIC.trim().split('\n').map(l => l.split(' | '))), CLAVE = 'rebota.idioma';
  /* sin haberlo elegido: español si el navegador está en español o en otra lengua de España; si no, inglés */
  let id = null; try { id = JSON.parse(localStorage.getItem(CLAVE)); } catch (e) { } if (id !== 'es' && id !== 'en') id = /^(es|ca|gl|eu)\b/i.test(navigator.language || 'es') ? 'es' : 'en';
  const busca = s => EN.get(s) ?? (s.includes(' contra ') ? s.split(' contra ').map(x => EN.get(x) ?? x).join(' vs ') : null);
  const tr = s => { if (id === 'es' || !s) return s; const k = s.trim(), r = busca(k.replace(/\s+/g, ' ')); return r == null ? s : s.replace(k, () => r); };
  const ATR = ['aria-label', 'title', 'placeholder'], hecho = new WeakMap(), no = n => (n = n.nodeType === 1 ? n : n.parentElement) && n.closest('[translate=no],script,style,textarea');
  /* hecho: para cada texto traducido, cómo era en español, para poder volver */
  const texto = n => { const v = n.data, h = hecho.get(n); if (h && v === h[1]) { if (id === 'es') n.data = h[0]; return; } if (id === 'es' || !/\p{L}|€/u.test(v) || no(n)) return; const t = tr(v); if (t !== v) { hecho.set(n, [v, t]); n.data = t; } };
  const atributos = n => { for (const a of ATR) { const v = n.getAttribute(a); if (!v) continue; const H = hecho.get(n) || {}, h = H[a]; if (h && v === h[1]) { if (id === 'es') n.setAttribute(a, h[0]); continue; } if (id === 'es' || no(n)) continue; const t = tr(v); if (t !== v) { hecho.set(n, { ...H, [a]: [v, t] }); n.setAttribute(a, t); } } };
  const rama = r => { if (r.nodeType === 3) return texto(r); if (r.nodeType !== 1) return; atributos(r); const w = document.createTreeWalker(r, 5); while (w.nextNode()) w.currentNode.nodeType === 3 ? texto(w.currentNode) : atributos(w.currentNode); };
  new MutationObserver(l => { if (id === 'es') return; for (const m of l) if (m.type === 'childList') m.addedNodes.forEach(rama); else if (m.type === 'attributes') atributos(m.target); else texto(m.target); }).observe(document.documentElement, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ATR });
  document.documentElement.lang = id;
  return { L: (es, en) => id === 'es' ? es : en, tr, idioma: () => id, ponIdioma: v => { if (v === id || v !== 'es' && v !== 'en') return; id = v; try { localStorage.setItem(CLAVE, JSON.stringify(v)); } catch (e) { } document.documentElement.lang = v; rama(document.documentElement); dispatchEvent(new Event('idioma')); } };
})();
