/* texts.js: frases que se escriben arriba en el vídeo. Cada modo tiene las suyas, según lo que pasa en él.
   La frase sale de la semilla, así una misma animación lleva siempre la misma; cfg.fr la cambia por la siguiente. */
'use strict';
const TEXTS = {
  corte: ['The sound of this sand 🤤', 'Wait for the last block 😌', 'Which color is next? 👇', 'Kinetic sand ASMR 🎧'],
  rejilla: ['Smaller every time 🤤', 'How small can it get? 👀', 'Wait for the last block 😌', 'Listen to those cubes 🎧'],
  vivo: ['Every slice moves the drawing 🤯', 'Watch the drawing come alive 👀', 'Wait for the last slice 😌', 'How is this made of sand? 😳'],
  galletas: ['Sand cookies 🍪🤤', 'Which shape is your favorite? 👇', 'Do not eat them 😅', 'Listen to every cut 🎧'],
  lluvia: ['Will it fill the box? 👀', 'It is raining cubes 🤤', 'Wait until the box is full 😌', 'Listen to those cubes 🎧'],
  milcortes: ['15 blocks → 3,840 cubes 🤯', 'Wait for the steel ball 👀', 'So. Many. Cuts. 🤤', 'Listen to every chop 🎧'],
  rodillo: ['1,544 cuts. No talking 🤯', 'The last tray is the best one 👀', 'Watch them all fall 🤤', 'Sound on for this one 🎧'],
  fabrica: ['A sand factory that never stops 🏭', 'Will they all fit? 👀', '3,087 tiny cubes 🤯', 'Listen to every slice 🎧'],
  cascada: ['Follow one cube to the bottom 👀', '3,680 cubes, one box 🤯', 'Wait until the box is full 😌', 'Sound on for this one 🎧'],
  tarros: ['Which jar is your favorite? 👇', 'Wait for the last jar 👀', 'Six colors, six jars 🤤', 'Listen to them pour 🎧'],
  torre: ['Will it reach the top? 👀', '4,560 cubes in one tower 🤯', 'Wait for the last layer 😌', 'Listen to every chop 🎧'],
  doble: ['Two blades, zero breaks 🔪', '4,960 cubes, one box 🤯', 'Left or right side? 👇', 'Sound on for this one 🎧'],
  guillotinas: ['Four blades that never stop 🔪', '6,000 cubes in one tank 🤯', 'Wait until it is full 😌', 'Listen to every chop 🎧'],
  palitos: ['One giant block, 4,400 cubes 🤯', 'Wait for the last layer 👀', 'Which color is your favorite? 👇', 'Listen to every slice 🎧'],
  molinos: ['Round and round, cube by cube 🎡', '2,000 cubes, two wheels 🤯', 'Watch every paddle fill up 😌', 'Sound on for this one 🎧'],
  reloj: ['Wait for it to open 👀', '3,000 cubes in one hourglass ⏳', 'The drop is so satisfying 😌', 'Sound on for this one 🎧'],
  fuente: ['Watch it overflow 😌', '2,784 cubes, one fountain ⛲', 'Level by level by level 🤤', 'Sound on for this one 🎧'],
  trampillas: ['Every color drops one floor 😌', 'Wait for the trapdoors 👀', '2,520 cubes, zero stops 🤯', 'Which layer is your favorite? 👇'],
  caracol: ['Round and round they go 🌀', '4,320 cubes down the slide 🤯', 'Wait until the tower fills up 😌', 'Sound on for this one 🎧'],
  fabricaN: ['A snow factory that never stops ❄️', 'Will they all fit? 👀', '3,087 tiny cubes 🤯', 'Listen to every slice 🎧'],
  fabricaT: ['A chalk factory that never stops 🏭', 'Will they all fit? 👀', '3,087 tiny cubes 🤯', 'Listen to every slice 🎧'],
  fruta: ['Wait until you see the inside 🤤', 'Which fruit is next? 👇', 'Fruit made of thousands of cubes 🍉', 'Sound on for this one 🎧'],
  comida: ['Every slice shows a new layer 🤤', 'Which one would you eat first? 👇', 'Food made of thousands of cubes 🍔', 'Sound on for this one 🎧'],
  dentro: ['Guess what is inside 👀', 'I did not expect the last one 😳', 'Wait for the last slice 😌', 'Sound on for this one 🎧'],
  rondas: ['From 8 cubes to 2,744 😮‍💨', 'Which round sounds best? 1 to 5 👇', '3 cuts vs 39 cuts 👀', 'Wait for the last round 🤤'],
  copa: ['Wait until it gets crushed 😮‍💨', 'Layer by layer 🤤', 'Would you crush it or leave it? 👇', 'Sound on for this one 🎧'],
  mazorca: ['Every layer hides another one 👀', 'Which layer is your favorite? 👇', 'Peeling it all the way down 😮‍💨', 'Sound on for this one 🎧'],
  cuadro: ['Guess the picture before it is done 👀', 'How many did you get right? 👇', 'Every layer hides a new picture 🤯', 'Wait for the last picture 😌'],
  carrera: ['Which color wins? 👇', 'Only one of them can win 🏁', 'Comment your color 👇', 'Did your color win? 👑'],
  silueta: ['Send this to your favorite person ❤️', 'Will it fill every corner? 👀', 'Wait until it is completely full 😌', 'Watch it fill up, cube by cube ✨'],
  encaje: ['Every piece fits perfectly 🧩', 'So satisfying when it fits 😌', 'Zero gaps. Every single time 👌', 'Watch every piece fit 👀'],
  cine: ['Every cut is a frame 🎬', 'Watch it move with every cut 👀', 'A movie made of cubes 🍿', 'What will it show next? 👇'],
  tritura: ['What should we shred next? 👇', 'Rainbow hidden inside 🌈', 'Bite by bite 😮‍💨', 'Sound on for this one 🎧'],
  cucharas: ['Every scoop hides a rainbow 🌈', 'Which scoop was the best? 👇', 'Wait for the final wipe 😌', 'Sound on for this one 🎧'],
  helice: ['Which shape is your favorite? 👇', 'New color every spin 🌈', 'It keeps getting faster 👀', 'Sound on for this one 🎧'],
  derriba: ['One floor per hit 💥', 'What should we smash next? 👇', 'Wait until it all comes down 👀', 'Sound on for this one 🎧'],
  pendulo: ['Back and forth, forever 😌', 'Every swing takes a slice 😮‍💨', 'Wait for the last swing 👀', 'Sound on for this one 🎧'],
  rueda: ['A new color every spin 🌈', 'It keeps getting faster 👀', 'Which color was the best? 👇', 'Sound on for this one 🎧'],
  iris: ['Watch the shutter close 📸', 'Snap. Slice. Repeat 😮‍💨', 'Wait for the last slice 👀', 'Sound on for this one 🎧'],
  tijera: ['The biggest scissors ever ✂️', 'Snip. Snip. Snip 😮‍💨', 'Wait for the last snip 👀', 'Sound on for this one 🎧'],
  panal: ['It never gets stuck 🤯', 'Thousands of pieces, zero jams 😮‍💨', 'Wait for the next block 👀', 'Sound on for this one 🎧'],
  cubos: ['From 1 cube to 15,000 🤯', 'It starts moving like water 🌊', 'Wait for the last one 👀', 'Which size is the best? 👇'],
  vaso: ['It does not fit… yet 👀', 'From 1 cube to liquid 🌊', 'Wait for the last pour 😮‍💨', 'Same block, smaller cubes 🤯'],
  impacto: ['Same ball, smaller cubes 🤯', 'From 1 cube to a splash 🌊', 'Wait for the last drop 👀', 'Which one is the best? 👇'],
  figura: ['Can you guess it? 👀', 'It gets sharper every drop 🤯', 'Wait for the last one 😮‍💨', 'When did you guess it? 👇'],
  doblar: ['Which one bends best? 👇', 'Wait for the last one 😮‍💨', 'From silk to solid 🤯', 'Sound on for this one 🎧'],
  viscoso: ['From honey to solid 🍯', 'Which % is your favourite? 👇', 'Wait for 100% 👀', 'It melts less every drop 🫠'],
  sabana: ['Wait for the last one 😮‍💨', 'From 1 face to pure silk 🪡', 'Every drop gets smoother 👀', '1 face vs 16,384 faces 🤯'],
  tubo: ['Will it reach the hole? 👀', 'Only 100% soft makes it 😮‍💨', 'Wait for the last drop 🌀', 'So close… wait for 100% 🤏'],
  ranura: ['Can it squeeze through? 👀', 'Only 100% soft gets out 😮‍💨', 'Wait for the last one 🤏', 'From solid to jelly 🫠'],
  pliega: ['Wait for 100% 😮‍💨', 'Will the marble fit? 🤔', 'It only works at 100% 👀', 'The last drop is so satisfying 🤍'],
  anillo: ['Wait for 0° 😮‍💨', 'Will the ring go down? 🤔', 'Only 0° works 👀', 'The last spin is so satisfying 🤍'],
  postes: ['All of them or none 👀', 'Will they all fit at once? 🤔', 'Wait for the 100% drop 😮‍💨', 'The last drop is so satisfying 🤍'],
  discos: ['Wait until they all line up 😮‍💨', 'Will it go through every disc? 👀', 'Every disc has to line up 🤯', 'The last drop is so satisfying 🤍'],
  bloque: ['Will it fit inside? 👀', 'Wait until it closes 😮‍💨', 'Watch it slide in at 100% 🤯', 'The last drop is so satisfying 🤍'],
  laminas: ['Wait for the perfect fit 👀', 'Only 100% fits 📐', 'The last one is so satisfying 😮‍💨', 'Will it ever fit? 🤔'],
  embudos: ['How soft does it need to be? 🫠', 'Will it fill the glass perfectly? 👀', 'Wait for the 100% one 😮‍💨', 'Will it reach the bottom? 👇'],
  prensa: ['Same force, softer every time 🫠', 'Watch it bounce back 👀', '0% vs 100% soft 🫠', 'So squishy 😮‍💨'],
  tarro: ['Filling the jar with jelly 🍬', 'How many will fit? 👀', 'So squishy 😮‍💨', 'Guess the number 👇'],
  blando: ['Same shape, softer every time 🫠', 'Will it fit? 👀', 'Wait until it is 100% soft 🫠', 'Which level is the best? 👇'],
  cubo: ['It solves itself first 🤯', 'Solved. Then sliced 😮‍💨', 'Wait until it is solved 👀', 'Could you solve it this fast? 👇'],
  /* con N, de nieve; con T, de tiza: las que no pueden decir «arena» */
  corteN: ['The sound of this snow 🤤', 'Wait for the last block 😌', 'Which color is next? 👇', 'Fresh snow ASMR ❄️'],
  corteT: ['The sound of this chalk 🤤', 'Wait for the last block 😌', 'Which color is next? 👇', 'Crushed chalk ASMR 🎧'],
  galletasN: ['Snow cookies ❄️🤤', 'Which shape is your favorite? 👇', 'Do not eat them 😅', 'Listen to every cut 🎧'],
  galletasT: ['Chalk cookies 🍪🤤', 'Which shape is your favorite? 👇', 'Do not eat them 😅', 'Listen to every cut 🎧'],
  quitanieves: ['What is under the snow? 👀', 'Guess the drawing 👇', 'Fresh snow ASMR ❄️', 'Wait for the last pass 😌'],
  zen: ['Breathe and watch 😌', 'Listen to the sand 🎧', 'Wait for the full pattern 👀', 'The calmest video today 🤤'],
  zenN: ['Breathe and watch 😌', 'Listen to the snow ❄️🎧', 'Wait for the full pattern 👀', 'The calmest video today 🤤'],
  peine: ['Every pass shows a new color 🤤', 'Which color is next? 👇', 'Wait for the last pass 👀', 'Listen to that scrape 🎧'],
  arte: ['Wait until the frame is full 😌', 'Every color makes a new dune 🤤', 'Would you hang it at home? 👇', 'Listen to the sand fall 🎧'],
  apisona: ['Crush them all 🤤', 'Listen to that crunch 🎧', 'Wait for the last row 👀', 'Crunchy or not? 👇'],
  gympress: ['Wait for the drop 🔥', 'Every kick makes more 💥', 'One more rep 💪', 'Sound on for this one 🔊'],
  gymside: ['Perfectly on beat 😮‍💨', 'Left. Right. DROP. 🔥', 'It never misses the beat 🔊', 'Keep moving 🏃'],
  gymclap: ['Every clap doubles them 👏', 'Wait for the drop 🔥', 'Clap. Clap. Chaos 🤯', 'Sound on 🔊'],
  gymbite: ['It bites on every beat 😳', 'Wait for the drop 🔥', 'No pain, no gain 💪', 'Volume up 🔊'],
  gymfour: ['1, 2, 3, 4… DROP 🔥', 'Four hammers. One beat 🔨', 'Do not skip leg day 🦵', 'Always on beat 😮‍💨'],
  gymswap: ['Up. Down. Repeat 💪', 'Wait for the drop 🔥', 'Never off beat 😮‍💨', 'Your next workout song 🎧'],
  gymcross: ['Four presses. One target 🎯', 'The core takes every hit 💥', 'Wait until the bass drops 🔥', 'Unbreakable 💪'],
  gymwoof: ['Feel the bass 🔊', 'Wait for the bass drop 🔥', 'Turn it up 🔊', 'Every kick makes more 🤯'],
  gymeq: ['You can see the music 🎶', 'Wait for the drop 🔥', 'Volume to the max 🔊', 'The beat makes more balls 🤯'],
  duroconos: ['Wait for the drop 😈', 'Two maces. Zero mercy 🔥', 'Turn it ALL the way up 🔊', 'They never miss a beat 🤯'],
  duroiris: ['Do not blink 👁️', 'Six blades. One beat 🔪', 'Wait until it closes 😳', 'Turn it ALL the way up 🔊'],
  durotriple: ['Three presses. No escape 😈', 'Wait for the last hit 💥', 'Heaviest beat ever 🔊', 'Crushed on every beat 🤯'],
  gymbar: ['One more rep 💪', 'Every rep makes more 🏋️', 'Reps until it is full 😮‍💨', 'Do not drop the bar 🏋️'],
  mace: ['The mace multiplies everything 🤯', 'Left. Right. Chaos 😳', 'Wait until it fills up 👀', 'Every hit makes more 💥'],
  maces: ['Three maces. One ball 😳', 'Which mace gets it first? 👇', 'It only gets worse 🤯', 'Can it survive the maces? 👀'],
  crane: ['Wrecking ball vs 1 ball 💥', 'Every hit makes more 🤯', 'Watch it swing 😌', 'Wait for the full chaos 😳'],
  flail: ['It never stops spinning 😵', 'No safe corner 😳', 'Every hit makes more 🤯', 'Round and round… 😌'],
  slam: ['Every slam makes more 🔨', 'Left or right? 👇', 'The heaviest hammer 😳', 'Wait for the last slam 🔨'],
  saw: ['Every cut makes more 🤯', 'The walls are not safe 😳', 'Watch the edges 👀', 'Smooth cuts only 😌'],
  glove: ['Every punch makes more 🥊', 'Left or right punch? 👇', 'One punch = more balls 🥊', 'Can it dodge the gloves? 👀'],
  flip: ['Endless pinball 😵', 'Every flip makes more 🤯', 'Pinball gone wrong 😳', 'Wait until it goes crazy 👀'],
  blades: ['Every spin makes more 🌀', 'Do not touch the blades 😳', 'Watch it fill up 😌', 'How many balls at the end? 👇'],
  yoyo: ['The yo-yo never misses 🪀', 'Every throw makes more 🪀', 'Where will it go next? 👇', 'So satisfying 😌'],
  eater: ['One bite, more balls 🤯', 'He is so hungry 😳', 'Feed him 👇', 'He only makes it worse 😂'],
  snake: ['The snake makes more 🐍', 'Run from the snake 😳', 'Every squeeze makes more 🐍', 'Wait until the box is full 🤯'],
  press: ['Every catch makes more 🤯', 'Catch one, get two 👀', 'It doubles every time 🤯', 'How many balls at the end? 👇'],
  pressbig: ['One giant press. Total chaos 😳', 'Slow… slow… x3 💥', 'Wait for the giant press 👀', 'So slow. So satisfying 😌'],
  pressfast: ['The fastest press ever ⚡', 'Too fast to escape 😳', 'Blink and it doubles ⚡', 'Can any ball dodge it? 👀'],
  pressrush: ['Every wall makes more 🤯', 'Will it catch the last one? 👀', 'One block. Infinite balls 😳', 'Wait until the box is full 🤯'],
  presspinch: ['No way out of this one 😳', 'Two walls. One ball. 👀', 'Every squeeze makes more 🤯', 'Where will it close next? 👇'],
  presshammer: ['The hammer never misses 🔨', 'Run! 🔨', 'Every smash makes more 🤯', 'Wait for the perfect smash 🔨'],
  pressdisc: ['Catch one, get two 🤯', 'It keeps rolling. They keep doubling 👀', 'One heavy disc. No escape 👀', 'Wait until the ring is full 😳'],
  presspiston: ['Which one is next? 👀', 'Dodge the pistons 😳', 'Every hit makes more balls 🤯', 'Left or right? 👇'],
  pressroll: ['Squashed? It multiplies 🤯', 'Watch it roll through them 😳', 'It never stops rolling 😌', 'How many balls at the end? 👇'],
  pressduo: ['Left. Right. Double. 😌', 'Which press gets it first? 👇', 'Every catch makes more 🤯', 'They never stop 👀'],
  presskeys: ['Like a deadly piano 🎹', 'Do not stand under the keys 😳', 'Every key makes more balls 🎹', 'Wait until it goes crazy 🤯'],
  presssplit: ['One big ball vs one press 😳', 'Smaller and smaller… 😌', 'How small can it get? 👇', 'Each hit splits it again 💥'],
  tunnel: ['Is there even an end? 👀', 'Every ring hides another one 😳', 'It never stops… or does it?', 'How many rings can it escape? 👇'],
  vault: ['Can it crack the safe? 🔐', 'Wait until all the gaps line up 😳', 'Every hit locks a ring 🔐', 'Wait for the perfect shot 🤯'],
  fuse: ['Every hit starts a fire 🔥', 'Watch the walls burn 🔥', 'Will it burn its way out? 👀', 'Wait for the last wall 🔥'],
  core: ['Can it reach the core? 👀', 'It has to break IN this time 😳', 'Break the shields. Hit the core. 💥', 'Wait until the core explodes 💥'],
  poly: ['Triangle. Square. Pentagon… 👀', 'Light every side to break it 💥', 'Each shape has one more side 😳', 'What shape comes next? 👇'],
  race: ['Which color wins? 👇', 'Pick a color before it ends 👀', 'First one out wins 🏁', 'Comment your color 👇'],
  survive: ['Only one will survive 😳', 'Which color survives? 👇', 'Do not touch the spikes 💀', 'Pick your ball. Good luck 👀'],
  duel: ['Which color takes the ring? 👇', 'Lose your color, you are out 💀', 'Only one color can win 😳', 'Pick a color 👀'],
  classic: ['Can it escape? 👀', 'Will it find the way out?', 'One gap. Every wall. 😳', 'Which wall will stop it?', 'Wait for the last wall 🤯'],
  classic2: ['Can they escape? 👀', 'Which ball gets out first?', 'Will they find the way out?', 'Wait for the last wall 🤯'],
  escapex: ['Every escape makes more balls 🤯', 'It starts with just 1 ball…', 'How many balls at the end? 👇', 'Escaping makes it worse 😳', 'Wait until it gets out of control'],
  freeze: ['How many balls will fit? 👇', 'Too slow = frozen 🥶', 'Wait until there is no space left', 'Every ball freezes in place 🧊', 'Guess the number of balls 👀'],
  grow: ['It grows with every bounce 😳', 'How big will it get? 👀', 'Will it fill the whole circle?', 'Every bounce makes it bigger', 'Wait until it runs out of space 🤯'],
  lines: ['Every bounce adds a line ✨', 'How many lines at the end? 👇', 'Watch the lines take over 🤯', 'It gets faster and faster…'],
  paint: ['Will it paint the whole circle? 🎨', 'Can it cover every spot? 👀', 'Wait until it is all painted 🎨', 'So satisfying when it is full 😌'],
  target: ['Can it hit every target? 🎯', 'It has to light up the whole ring', 'Every round gets faster 😳', 'Wait for the last target 🎯'],
  shatter: ['How many hits until it breaks? 💥', 'Every hit cracks the wall 😳', 'Can it break every wall?', 'Wait for the last wall to break 💥'],
  match: ['Only the same color breaks 👀', 'Match the color to break it 🌈', 'Can it clear every color?', 'Right color = smash 💥'],
  portal: ['Where will it come out? 🌀', 'In one portal, out the other 🌀', 'The portals keep making more 😳', 'Wait until the portals go crazy 🤯'],

  multiply: ['Every bounce makes a new ball 🤯', 'It starts with just 1 ball…', 'How many balls until it bursts? 👇', 'Wait until it is full 😳', '1 ball. Then 2. Then chaos.'],
  escape: ['Every broken ring adds more balls 🤯', 'How many rings can they break?', 'More rings broken = more balls 😳', 'Wait for the last ring 👀'],
  bricks: ['Can they break every brick? 🧱', 'Break bricks, get more balls 🤯', 'Will any brick survive? 👀', 'Wait for the last brick 🧱'],
  mitosis: ['One cell. Watch it divide 🦠', '1 becomes 2. 2 become 4…', 'How many cells at the end? 👇', 'Wait until there is no space left 😳'],
  cascade: ['Every gate doubles the balls 🤯', 'How many balls at the bottom? 👇', 'Wait for the avalanche 😳', 'It only gets crazier from here 👀'],
  fission: ['One hit starts it all 💥', 'Chain reaction in 3, 2, 1… ☢️', 'It only takes one particle 😳', 'Wait for the chain reaction 🤯'],
  flock: ['One light becomes a swarm ✨', 'Watch it split again and again', 'It starts with a single light…', 'Wait until they all dance ✨'],

  merge: ['Same size? They merge 😌', 'How big will the last one get? 👀', 'Two become one, again and again', 'Wait for the giant one 🤯'],
  tower: ['Each bounce breaks more glass 💥', 'How far down will it smash? 👀', 'It breaks more every time 😳', 'Wait for the final smash 💥'],
  net: ['When will the ring snap? 👀', 'How many balls can it hold? 👇', 'One ball too many… 😳', 'Wait for the snap 💥'],
  domino: ['Wait for the last domino 😌', 'One push is all it takes', 'Watch the colors appear 🌈', 'Do not blink 👀'],
  jelly: ['How many jellies will fit? 👇', 'So squishy 😌', 'Watch them squish together', 'The most satisfying squish 🤤'],
  liquid: ['Will it fill to the top? 👀', 'Watch the colors flow 🌈', 'Filling it with color 😌', 'So smooth 🤤'],
  sand: ['Wait until it all blows up 💥', 'Layer by layer… then it all explodes', 'Watch the layers build up 😌', 'Stay for the ending ⏳'],
  plinko: ['Where will most of them land? 👇', 'Random bounces, perfect shape 🤯', 'It looks random… just wait 👀', 'Watch the pattern appear 😌'],
  bubble: ['Wait for them to pop 🫧', 'Every bubble finds its place 😌', 'One pop starts them all 🫧', 'Watch the shape appear 👀'],
  magnet: ['Can it collect every dot? 🧲', 'It attracts everything 🧲', 'Watch it pull them all in 😳', 'Wait for the perfect ball 😌'],

  melody: ['What shape will it draw? 👇', 'Guess the shape before the end 👀', 'Every bounce plays a note 🎶', 'Sound on for this one 🔊'],
  rhythm: ['Wait until they all hit at once 🤯', 'Every ball has its own beat 🎶', 'Out of sync… until the end 👀', 'Sound on for this one 🔊'],
  threads: ['Wait for the last thread ✨', 'Every bounce adds a thread 😌', 'Random? Watch it close perfectly', 'Guess the final pattern 👀'],
  fold: ['Every hit flips the rings 😳', 'Watch the rings turn one by one', 'Your brain will love this 🧠', 'Follow the rings 👀'],
  ripple: ['One hit moves them all 🌊', 'Watch the waves collide 🌊', 'Every hit makes a new wave 😌', 'Wait for the big one 🌊'],
  mandala: ['Watch the pattern build itself ✨', 'Perfect symmetry 😌', 'Guess the final pattern 👀', 'Every stroke is mirrored ✨'],
  spiro: ['Wait for the line to close 😌', 'One line, one perfect flower 🌸', 'Watch it close perfectly ✨', 'Guess the final shape 👀'],
  sort: ['From chaos to perfect order 😌', 'Wait until every color fits 🌈', 'Watch the colors sort themselves', 'So satisfying when it is done 🌈'],

  chaos: ['Almost identical… then chaos 🤯', 'Wait until time goes backwards ⏪', 'A tiny difference changes it all', 'They start together. Just watch 👀'],
  nova: ['Watch a star explode 💥', 'It swallows everything… then boom', 'A galaxy is about to be born 🌌', 'Wait for the explosion 🤯'],
  crystal: ['No two are ever the same ❄️', 'Watch a snowflake grow ❄️', 'Guess the final shape ❄️', 'Nature is satisfying 😌'],
  territory: ['Which color will win? 👇', 'Pick a color before it ends 👀', 'Only one color can win 😳', 'Comment your color 👇'],
};
function fraseDe(id, seed, sc, fr = 0) { const l = (sc && sc.frases && sc.frases()) || (id === 'classic' && sc && sc.nb > 1 && TEXTS.classic2) || TEXTS[id + ((sc && sc.sx) || '')] || TEXTS[id]; return l ? l[((seed >>> 3) % l.length + fr) % l.length] : null; }

/* descripción para publicar: una frase del modo (otra que la del vídeo), una llamada y cinco hashtags, que es el máximo que
   admiten Instagram y TikTok. k: cuántas veces se ha pedido otra */
const LLAMA = ['Follow for a new one every day 🔁', 'Send this to someone who needs it 😌', 'Save it for later 🔖', 'Did you watch until the end? 👀', 'Rate it from 1 to 10 👇'];
const TAGS = [['bouncingball', 'ballescape'], ['multiply', 'bouncingball'], ['simulation', 'marblerun'], ['visualart', 'loop'], ['space', 'visualart'], ['bouncingball', 'ballescape'], ['hydraulicpress', 'multiply'], ['multiply', 'chaos'], ['gymmotivation', 'workoutmusic'], ['relaxing', 'calm']];
function descripcion(r, k = 0, fr = 0) {
  const m = MODE[r.id], x = (r.seed >>> 5) + k, frase = fraseDe(r.id, r.seed, r.sc, fr + 1 + k) || 'So satisfying 😌', ll = LLAMA.filter(l => !(/👇|\?/.test(frase) && /👇|\?/.test(l))), T = r.snd.tema;
  const son = T ? T.li === 'cow' ? 'phonk' : T.kick === 'gaba' ? 'hardcore' : T.kick === 'hard' ? 'hardstyle' : 'edm' : r.snd.song ? 'pianomusic' : 'asmr', modo = m.lucha ? ['ballfight', 'whowillwin'] : TAGS[m.g] || TAGS[0];
  return frase + '\n' + ll[x % ll.length] + '\n\n' + ['satisfying', ...modo, son, ['oddlysatisfying', 'physics', 'animation', 'fyp'][x % 4]].map(t => '#' + t).join(' ');
}

/* la frase, dibujada una vez en un lienzo que Gfx pone encima de cada fotograma. Medidas en unidades del lienzo lógico
   de 1080 × 1920: queda bajo las pestañas de TikTok y por encima de la animación */
/* sitio para la frase: [tamaño, cuánto baja, alto del desvanecido]. Casi todos van a tamaño completo y sólo bajan lo justo;
   lo que aun así suba se desvanece antes de llegar a las letras (Gfx.end) */
const MARCO = {}; for (const [m, ids] of [[[1, 75], 'duroconos duroiris durotriple gympress gymside gymclap gymbite gymfour gymswap gymcross gymwoof gymeq gymbar mace maces crane flail slam saw glove flip blades yoyo eater snake press pressbig pressfast pressrush presspinch presshammer pressdisc presspiston pressroll pressduo presskeys presssplit freeze lines threads rhythm tunnel vault fuse core poly race survive duel bricks bubble classic escape escapex fold grow paint mandala spiro shatter target match mitosis multiply ripple portal'], [[1, 60], 'merge jelly liquid cascade'], [[1, 95], 'magnet'], [[.95, 110], 'sand'], [[1, 120], 'sort'], [[.95, 138], 'plinko'], [[.94, 175], 'territory fission'], [[.88, 160], 'flock'], [[1, 50, 330], 'nova'], [[.92, 130], 'quitanieves apisona'], [[.95, 105], 'milcortes fabrica tarros torre palitos corte fruta comida dentro rondas copa mazorca cuadro carrera silueta encaje cine tritura cucharas helice derriba pendulo rueda iris tijera cubo'], [[.90, 130], 'rodillo'], [[.90, 150], 'guillotinas'], [[.84, 195], 'cascada doble caracol molinos reloj fuente trampillas'], [[.96, 60], 'zen peine galletas'], [[.90, 150], 'arte'], [[.90, -70], 'pliega laminas anillo bloque postes discos'], [[.94, -60], 'sabana'], [[.90, -55], 'tubo ranura'], [[.92, -40], 'cubos vaso impacto figura viscoso'], [[.95, -30], 'panal'], [[.90, -40], 'embudos blando'], [[.88, -55], 'prensa'], [[.88, -30], 'tarro']]) for (const i of ids.split(' ')) MARCO[i] = m;
/* sin frase sólo queda la cuenta de cubos: las torres con la cuchilla arriba bajan lo justo para que no la pise */
const marcoDe = (id, frase) => frase || MODE[id]?.prueba ? MARCO[id] : MARCO[id]?.[0] === .84 ? [.88, 150] : id === 'guillotinas' || id === 'rodillo' ? [.92, 110] : id === 'silueta' ? [.96, 35] : undefined;
const TXT = { w: 1080, h: 220, top: 210, k: 4 / 3, font: '700 70px Figtree,"Segoe UI Emoji","Apple Color Emoji","Noto Color Emoji",sans-serif' };
const cargaLetras = (n = 0) => Promise.all([document.fonts.load('700 74px Figtree', 'Can it escape?'), document.fonts.load('700 88px Unbounded', 'FIGHT 0123')]).then(l => { if (l.every(f => f.length)) window.letrasOk = true; else if (n < 40) return new Promise(r => setTimeout(r, 150)).then(() => cargaLetras(n + 1)); }).catch(() => { });
const letra = Promise.race([cargaLetras(), new Promise(r => setTimeout(r, 4000))]);
/* una: en los modos de cubitos, una sola línea y más arriba, para que ni la frase ni la cuenta tapen el corte. Con 2 (Prueba), más pequeña y aún más arriba: la animación va al centro */
function lienzoFrase(s, una) {
  const c = document.createElement('canvas'), x = c.getContext('2d'); c.width = TXT.w * TXT.k; c.height = TXT.h * TXT.k; x.scale(TXT.k, TXT.k);
  x.font = TXT.font; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round'; const an = t => x.measureText(t).width; let l = [s];
  if (!una && an(s) > 860) { const p = s.split(' '); let b = 1e9; for (let i = 1; i < p.length; i++) { const u = p.slice(0, i).join(' '), v = p.slice(i).join(' '), m = Math.max(an(u), an(v)) + (i === p.length - 1 && !/\w/.test(v) ? 1e4 : 0); if (m < b) { b = m; l = [u, v]; } } }
  const f = Math.min(una === 2 ? .84 : 1, 900 / Math.max(...l.map(an))); const cy = una ? 54 : TXT.h / 2; c.una = una; c.top = una === 2 ? 128 : TXT.top; c.bajo = c.top + cy + (l.length * 41 + 6) * f; x.translate(TXT.w / 2, cy); x.scale(f, f);
  l.forEach((t, i) => { const y = (i - (l.length - 1) / 2) * 82; x.lineWidth = 17; x.strokeStyle = '#0b0b0e'; x.strokeText(t, 0, y); }); l.forEach((t, i) => { x.fillStyle = '#fff'; x.fillText(t, 0, (i - (l.length - 1) / 2) * 82); }); return c;
}
