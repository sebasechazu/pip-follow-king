# Pip y el Rey del Hollow — técnico

## Build: fuente vs. generado

`node build.mjs` toma `src/js/*.js` en orden de nombre, los concatena en un solo scope, valida que no haya nombres de función de nivel superior duplicados ni errores de sintaxis, reemplaza el marcador `/*@@JS@@*/` de `src/shell.html` y escribe `pip-hollow-king.html`. Después copia ese HTML a `dist/index.html` y todos los archivos de `pwa/` a `dist/` (la carpeta que se despliega).

| Tipo | Archivos |
|---|---|
| Fuente (se edita) | `src/shell.html`, `src/js/*.js`, `pwa/sw.js`, `pwa/manifest.webmanifest` |
| Generado (no se edita) | `pip-hollow-king.html`, `dist/` (los pisa el build), `pwa/icon-*.png` (los genera `node make-icons.mjs`) |

Los archivos de `src/js/` no son módulos: comparten scope, sin `import`/`export`.

`pwa/three.module.min.js` es la copia sin modificar de Three.js 0.160.0 (no se edita); el build la copia a `dist/` junto con el resto de `pwa/`. El import dinámico relativo del loader se resuelve contra la URL de la página, así que en `dist/` encuentra el archivo y en el `pip-hollow-king.html` suelto (file://) cae al CDN.

## Archivos

| Archivo | Qué hace |
|---|---|
| `src/shell.html` | HTML, CSS y marcado del HUD, diálogos, título/fin y controles táctiles; registra el service worker y trae el marcador del JS. |
| `00-three-loader.js` | Carga Three.js 0.160.0 desde la copia del repo (`pwa/three.module.min.js`, junto a `index.html`) con jsDelivr y unpkg de respaldo; muestra un mensaje si no se puede cargar. |
| `01-constants.js` | Medidas (pantalla 20×15, mundo 60×90), cámara fija inclinada y helpers (`$`, `clamp`, `lerp`, `rng`, `angDiff`, `turn`). |
| `02-renderer-post.js` | Renderer WebGL, escena, cámara 4:3, luces y sombras, entorno PMREM y pase de posproceso tilt-shift. |
| `03-geometry-materials.js` | Geometrías y materiales compartidos, más el helper para fusionar mallas. |
| `04-models.js` | Modelos armados con primitivas: Pip, aldeanos, los seis enemigos, los dos jefes, ítems, cofre, cartel, reja, puerta, sello, bloque, gallina y gato. |
| `05-audio.js` | Música y efectos sintetizados con Web Audio; `Sound.toggle()` silencia. |
| `06a-screens.js` | Las 18 pantallas (mapas ASCII), los NPC, las tablas de diálogo y la validación del mapa. |
| `06b-terrain.js` | Terreno genérico: árboles, acantilado, relieve y el piso de cada pantalla. |
| `06c-village.js` | La aldea: casas (con la ventana de transparencia), cercas, fuente, decorados y animales. |
| `06d-water.js` | Agua y orilla: máscara de tierra, playa, agua, pasto y flores. |
| `06e-temple.js` | El templo antiguo: muros, columnas, estatuas, relieves, braseros y la puerta de piedra. |
| `06f-build-screen.js` | Armado de cada pantalla (`buildScreen`) y del decorado de alrededor (`buildOutskirts`). |
| `07-game-state.js` | Estado `S`, efectos (partículas y anillos) y `newGame()`. |
| `08-collision.js` | Colisión de cajas contra la grilla de tiles y otros sólidos (`moveEnt`). |
| `09-screens.js` | Cambio de pantalla (`enterScreen`), paneo de cámara y limpieza de lo transitorio al salir. |
| `10-items.js` | Monedas, corazones y bellotas: aparición y recolección. |
| `11-player.js` | Movimiento de Pip, espada, escudo, daño e invulnerabilidad. |
| `12-push-block-puzzle.js` | Bloques empujables, placas interruptoras, rejas y placa que reinicia el puzzle; con `clear: true` la reja además exige que no quede ningún enemigo vivo en la sala. |
| `13-enemies.js` | Tabla `ENEMY_TYPES` (sapo, carnero, arquero, murciélago, escudero y araña), su comportamiento y los proyectiles. |
| `14-boss.js` | Jefes: tabla `BOSSES` (nombre de la barra, bandera que lo da por vencido, constructor), el Rey Gloomcrown (salto, lluvia de esporas e invocación al 50 % de vida) y el Barón Cornamusgo (embestidor). |
| `15-interaction-dialogue.js` | Interacción (NPC, carteles, cofres, puertas, sello) y cuadros de diálogo. |
| `15b-shop.js` | Tienda de Mila: catálogo `SHOP` por categoría, panel HTML con pestañas, vista previa 3D para probar sin gastar, confirmación de compra/uso y `applyOutfit()` (cambia la ropa de Pip). |
| `16-ui-hud.js` | HUD, objetivo, toast, pantallas de título y fin, `startPlay`, `restart`, `toggleMute`. |
| `16b-minimapa.js` | Minimapa de la región, mapa grande del mundo, menú desplegable del HUD y la lista de pantallas visitadas. |
| `17-input.js` | Teclado y controles táctiles. |
| `17b-save.js` | Guardado en `localStorage` (una clave con versión), carga de la partida, Continuar / Nueva partida del título y reaparición tras morir. |
| `18-loop.js` | Animación del mundo, cámara, `resize`, `tick`/`frame`, `update`, arranque y hook `window.__game`. |

## Misiones (objetivo del HUD)

El objetivo que muestra el HUD sale de la lista `MISSIONS` de `src/js/16-ui-hud.js`: cada paso tiene `texto` y `hecha(f, p)` (`f` = `S.flags`, `p` = `S.p`), y `objective()` devuelve el texto del primer paso no cumplido (vacío si `bossDead` o si están todos hechos). Para una misión nueva, se agrega un paso en orden.

## Jefes

Cada pantalla con jefe lleva `bossKind` (`'rey'` en D5, `'baron'` en D6) y la tabla `BOSSES` de `src/js/14-boss.js` dice el nombre que va en la barra, la bandera que lo da por vencido (`bossDead`, `ramDead`) y cómo se construye. `bossAlive(scr)` decide si la sala usa el tema `boss` (luz, fondo y canción) o el de mazmorra común: una sala con el jefe vencido se ve y suena como mazmorra normal. El nombre de `#bossname` sale de `scr.boss.name` al entrar (`enterScreen`); la barra se oculta al salir y al morir el jefe. El objeto del jefe trae `update`, `idle`, `hit` y `talk` (solo el Rey), así que `updateEnemies`, `swordHit`, `updateInteraction` y `__game.hitBoss()` no distinguen qué jefe es.

- **Modelos:** `buildToadKing()` (sapo gigante con corona en la nuca y capa sobre el lomo) y `buildBull()` (toro con joroba, hocico pálido, orejas al costado y cuernos hacia afuera) en `src/js/04-models.js`, armados como los enemigos (`partGeo` + `piece` + `enemyMat`). Los dos devuelven `root`, `g`, `capM` (el cuerpo, que brilla cuando se lo puede golpear), `crown`, `eyes`, `mouth`, `armL`, `armR` y `mats`; el toro agrega `head`, que `updateBaron()` baja para avisar, embestir y cuando queda aturdido. `mouth` es un grupo con la malla adentro, así que `scale.y = 1` es la boca cerrada.
- **Barón Cornamusgo** (D6, celda (0,2), se entra desde D8 por el oeste): mira a Pip, avisa 0,8 s (tiembla, anillo en el piso) y embiste en línea recta. Solo se lo puede golpear aturdido contra la pared (2 s) o en el descanso de 0,8 s tras una embestida que se quedó sin camino. Al 50 % de vida embiste más rápido y encadena dos embestidas. El golpe hace 2 de daño y empuja a Pip a lo largo de la embestida (27 casillas de impulso, 12 con el escudo): el escudo saca el daño pero no lo frena, a diferencia del carnero común. Nunca entra en la casilla de la abertura ni sale de la sala. Al vencerlo: `ramDead`, contenedor de corazón (+2 maxHp, vida llena) y `saveGame()`; no termina el juego.
- Si salís en mitad de la pelea, vuelve entero (misma regla que el Rey).

## Jefe: final alternativo (vía pacífica)

Con `S.flags.encargoDone` (encargo de Bruna) y el jefe vivo en D5, `updateInteraction()` (`15-interaction-dialogue.js`) ofrece `Hablar` cerca del rey: la entrada `BOSS_TALK` se consulta en vivo contra `S.screen.boss`, así que no queda colgada al salir de la sala. Al terminar el diálogo se prenden `pacifico` y `bossDead`, el jefe se quita de la escena igual que al morir y el juego pasa a `winwait`; `showEnd()` muestra el texto alternativo si `pacifico`.

## Datos guardados en el dispositivo

La partida se guarda en `localStorage`, en una sola clave con número de versión (`pip-hollow-king.save`, `SAVE_V` = 3), desde `src/js/17b-save.js`. La v3 guarda el estado de cada región y migra las partidas v2.

| Se guarda | No se guarda |
|---|---|
| `flags` (también las de los jefes: `bossDead`, `ramDead`), vida y vida máxima, monedas, bellotas, llave, nivel de espada, tiempo de juego | enemigos vivos, el jefe (vuelve entero si no está vencido) |
| enemigos muertos (`dead`: id de pantalla + casilla de origen), que no vuelven en esa partida | |
| pantalla actual y casilla de entrada | |
| ítems permanentes ya recogidos (bellotas y llave), ropa comprada (`owned`) y puesta (`wear`) | |
| `visited`: las pantallas ya visitadas (el minimapa) | |
| por región (`regions`): cofres, puertas, rejas, sello, bloques, arbustos en pie, ítems sueltos, `pacified`, `dead` y `ofrenda` | |

- **Guardado automático** (`saveGame()`) al cambiar de pantalla y en cada hito: ítem, cofre, puerta, sello, reja resuelta, charla con recompensa y compra. Si `localStorage` no está disponible o está lleno, el juego sigue igual, sin guardar.
- **Estado por región:** `snapshot()` arma el guardado a partir del anterior (`prevSave()`) y solo pisa la región en la que está Pip; las demás siguen como estaban. Cada región lleva `chests`, `doors`, `gates`, `seal`, `blocks`, `bushes`, `items`, `pacified`, `dead` y `ofrenda`: `pacified` y `ofrenda` quedan listos para la ruta pacífica y usan los mismos ids que `dead` (pantalla + casilla).
- **Migración v2 → v3:** al leer una partida v2 (con `regions` o sin ellos) el juego copia primero el guardado original en `pip-hollow-king.save.bak` y lo migra: el estado de cada región, las banderas de los jefes y `visited` (vacía en las partidas viejas). Una v2 sin `regions` reparte los cofres, puertas y rejas por la región de su pantalla y deja el sello en el centro. Una partida con basura o de otra versión se ignora y no pisa el `.bak`.
- **Banderas de los jefes:** `flags` se guarda entero. `saveGame()` ya no se saltea cuando el rey está muerto: el final del juego sigue borrando la partida (`clearSave()`), así que ganar termina igual que antes.
- **Continuar / Nueva partida:** con partida guardada el título muestra dos botones `<button>` (Enter = Continuar, y una tecla cualquiera no pisa la partida); sin partida, el título queda como antes y arranca con cualquier tecla o toque. "Nueva partida" pide confirmación dentro de la página antes de borrar.
- **Al morir**, "otra vez" vuelve a la aldea con la vida llena y conserva monedas, bellotas, llave, mejoras, corazones, cofres abiertos y progreso (`respawn()`). **Al ganar**, la partida guardada se borra.
- **Ids estables:** cofres, ítems y enemigos se identifican por id de pantalla + casilla (`tileId`), no por índice del array, así que agregar pantallas no invalida los guardados.
- **Enemigos muertos:** un enemigo que mataste no vuelve nunca en esa partida (ni al alejarte, ni al morir Pip, ni al cerrar y Continuar); solo con partida nueva. Al morir se registra su id en `S.dead` y se guarda en el momento (`saveGame()`), así que cerrar sin cambiar de pantalla no lo revive. La araña que se divide cuenta como muerta solo cuando murieron la grande y sus dos crías; si te vas con una cría viva, vuelve la grande entera. Los que invoca el jefe no se registran (`sp: null`).
- **Tienda:** `SHOP` (`15b-shop.js`) es el catálogo agrupado por categoría, una pestaña por categoría; el primer artículo de cada una es el original y es gratis. Tocar un artículo solo lo prueba en la vista previa (`shopPick()`): no gasta, no cambia `wear` ni guarda. El botón de abajo confirma (`shopConfirm()`): "Comprar N" descuenta `priceOf(it)` (5 los colores, 10 los sombreros, 15 la capa), "Usar" aplica lo ya comprado y sin monedas suficientes queda deshabilitado diciendo cuánto falta; ahí sí corre `saveGame()`. Cerrar (botón o Esc) descarta lo probado. `owned` y `wear` se guardan; una partida sin esos campos, o con basura, carga con la ropa original y nada comprado. `applyOutfit()` cambia el color al instante: solo intercambia la geometría cacheada por color (`heroGeo`), sin crear materiales ni mallas nuevas. `newGame()` vuelve a la ropa original.
- **Vista previa de la tienda:** `shopScene` con `shopHero` (un `buildHero()` creado una sola vez, con las mismas geometrías cacheadas de Pip) la dibuja el mismo renderer dentro del cuadro `#shopview` (`renderShopView()`, con viewport y scissor); mientras la tienda está abierta no se dibuja el mundo. Pip gira en `frame()`.
- **Guardado viejo:** una partida sin el campo `dead`, o con basura en él, carga con todos los enemigos vivos; los ids que no corresponden a un spawn del mapa se descartan al cargar.
- **Datos inválidos** (JSON roto, otra versión, tipos equivocados, ids que ya no existen) se ignoran sin romper: `readSave()` devuelve `null` y el título arranca como si no hubiera partida; los ids desconocidos se descartan al cargar.

## PWA

- `pwa/manifest.webmanifest`: `display: fullscreen`, `orientation: landscape`, `start_url` y `scope` `./`, íconos 192 y 512.
- `pwa/sw.js`: caché `pip-v93`; estrategia red primero con respaldo en caché. Precarga `./`, `index.html`, el manifest, los íconos y `three.module.min.js`; también guarda cualquier copia del CDN que se haya pedido como respaldo. Al activarse borra las cachés con otro nombre y toma el control de la página.
- Si cambia el juego, hay que subir el nombre de `CACHE` en `pwa/sw.js` para que se descarten las copias viejas.
- **Cartel de versión nueva** (`#upd` en `src/shell.html`): cuando el service worker nuevo llega a `installed` con la página todavía controlada por el anterior, aparece un cartel chico abajo al centro con **Actualizar** (hace `location.reload()`; la recarga la decide el jugador, no se corta la partida sola) y una ✕ para descartarlo. Se busca actualización al volver a la app (`visibilitychange`) y cada 30 minutos; con el cuadro de diálogo abierto el cartel se oculta.

## Controles (`src/js/17-input.js`)

| Acción | Teclado | Táctil |
|---|---|---|
| Mover (8 direcciones) | WASD o flechas | Stick flotante en la mitad izquierda inferior |
| Espada | J o Espacio | Botón grande `bA` |
| Escudo (se mantiene) | K o Shift | Botón `bB` |
| Interactuar | E, Enter o L | Botón `bC` (se ilumina cuando hay algo cerca) |
| Silenciar | Botón ♫ del menú | Botón ♫ del menú |
| Pausar / reanudar | P o Esc, o el botón ❚❚ del menú | Botón ❚❚ del menú |
| Mapa grande | M (o Esc para cerrarlo) | Tocando el minimapa |

En pausa (`S.mode === 'pause'`, solo desde `play`) `tick()` corta antes de `update()`: no se mueve nada, la cámara queda quieta y no suenan efectos de combate; la música sigue. El overlay tiene **Seguir** (vuelve a `play`) y **Salir al menú** (`quitToMenu()`: guarda con `saveGame()` y vuelve al título, que muestra **Continuar**). En pantallas táctiles el HUD se mide con `--px` (la unidad de los botones) en vez de `--u`.

En el título, sin partida guardada, arranca con cualquier tecla o toque; con partida guardada, Enter o el botón Continuar. En la pantalla de fin, Enter o Espacio reinician (tras morir, desde la aldea con la vida llena). La capa táctil aparece si el puntero es grueso o al primer toque; en ese primer toque se pide pantalla completa y orientación horizontal.

## Minimapa, mapa grande y menú desplegable (`src/js/16b-minimapa.js`)

- **Minimapa:** `#mm`, un `<canvas>` dentro de `#stage`, arriba a la derecha y semitransparente. Dibuja la grilla de la región actual (`S.region`): las pantallas visitadas con su terreno simplificado (`MAPA_COL`, los colores del plano del centro), las demás oscuras, la actual con borde dorado y Pip como punto. Los portales y la sala del jefe solo aparecen cuando se los vio. El terreno se dibuja una vez en un canvas aparte y a cada frame solo se pintan los puntos, así que el minimapa no se redibuja entero.
- **Mapa grande:** el mismo `#mm` con la clase `panel`: las 5 regiones con sus mazmorras, la región actual resaltada, los portales abiertos y las gemas encendidas (`drawPlanoMundo`). Se abre tocando el minimapa o con `M`, y se cierra tocando, con `M` o con Esc. Mientras está abierto el juego está en `S.mode === 'map'`: `tick()` no llama a `update()`, así que Pip no se mueve (el mundo sigue vivo). El botón ❚❚ del menú cierra el mapa antes de pausar.
- **Menú desplegable:** `#mmmenu` está en `src/shell.html`: un botón ••• con los botones reales del HUD (pausa, pantalla completa y música) en `#mmdrop`. Se abre con el botón y se cierra al elegir uno o al tocar afuera.
- **Pantallas visitadas:** `S.visited` se guarda en el campo `visited` de la v3. Una partida vieja sin `visited` arranca con la pantalla actual y la aldea (`applySave`).
- La galería (`?muestra`) usa los mismos: `mmSet('mini')`, `mmSet('mapa')` y `mmSet('off')`.

## Cómo agregar una pantalla

Se agrega una entrada al final del array `SCREENS` (`src/js/06a-screens.js`): el índice en el array es la semilla del aspecto (piso, árboles, arbustos), así que **no se reordenan ni se mueven las pantallas existentes**.

| Campo | Para qué |
|---|---|
| `id`, `sx`, `sz`, `kind` | Nombre, celda en la grilla de 3×6 y tema (`village`, `forest`, `dungeon`). Con `GW = 3 * SW` y `GH = 6 * SH` (`01-constants.js`) la grilla queda llena: las filas `sz` 0–3 son mazmorra y las 4–5 bosque y aldea; `buildOutskirts()` solo llena lo que rodea la grilla (pinos y acantilado desde afuera, roca maciza desde adentro) |
| `map` | 15 filas × 20 caracteres |
| `sign` | Texto del cartel `s` (obligatorio si hay un `s`) |
| `chest` | `'heart'` o `'coins'` (por defecto, monedas) |
| `posts` | Columnas de los postes de piedra de la entrada, en la fila 0 |
| `hasSeal` | `true` en la pantalla cuyo sello abre `openSeal()` |
| `entered` | `true` en la pantalla que marca "entró al Hollow" |
| `torchX` | Columnas de antorchas de una mazmorra (por defecto `[4, 15]`) |

Caracteres del mapa: `#` muro/árbol, `.` pasto, `,` camino, `~` agua, `u` fuente (bloque de 3×3, una sola pieza redonda escalada para llenarlo), `P` inicio (una sola en todo el mundo), `1` sapo (salta), `2` carnero (embiste y empuja), `3` arquero (se aleja o se acerca, y tira una flecha), `4` murciélago, `5` escudero, `6` araña que se divide en dos crías, `a` bellota, `k` llave, `c` cofre, `s` cartel, `t` árbol, `r` roca, `b` arbusto, `o` tocón, `h` casa, `f` cerca, `l` farol, `w` pozo, `m` cajas, `B` bloque, `S` placa, `R` placa de reinicio, `G` reja, `D` puerta, `X` sello, `M`/`N`/`O` NPC (cada uno necesita entrada en `NPCS` y `TALK`).

NPCs de la aldea (pantalla `V`, columnas y filas en base 0): `M` Anciana Marla (4,10), `N` Bruna (16,10), `O` Odo (18,3), `T` Tomás (4,3) y `L` Lía (6,3); cada uno al lado de la puerta de su casa, sin pisarla. `T` y `L` están en `SOLID_CH`, `NPC_CH` y el `switch` de `buildScreen` igual que `M`/`N`/`O`. El `O` del mapa es Odo en la aldea y el portal en las pantallas con portal (`F1`, `F4`, `F5`, `F7`): por eso en `buildScreen` el caso del portal va dentro del caso de los NPC y solo se usa si la pantalla tiene `portal`. Mila no es una casilla del mapa: `buildScreen` la agrega como NPC (`NPCS.mila`, `TALK.mila`, `still: true`) en (13,7 / 4,75), al oeste del puesto con toldo y a la vista de la cámara; al terminar su saludo se abre el panel de la tienda.

Plano de la mazmorra (grilla 3×6): camino principal D1 (0,3) → D2 (1,3) → D3 (2,3) → D7 (2,2) → D8 (1,2) → D4 (1,1) → D11 (2,1) → D5 (2,0); desvío del jefe secundario D8 → D6 (0,2); desvío del premio D4 → D9 (0,1) → D10 (0,0) → D12 (1,0). Solo esas conexiones están abiertas. Cada sala mezcla puzzle y combate, con 3 a 5 enemigos. D2, D7, D9 y D10 abren la reja con bloques sobre las placas (D10 con tres placas, una en L); D8 y D11 llevan `clear: true` en su definición y `checkSwitches()` solo abre la reja cuando todos los spawns de la sala están en `S.dead` (D11 pide además las placas). `damageEnemy()` vuelve a llamar a `checkSwitches()` al morir un enemigo y `applySave()` la llama al cargar, así que una partida con la sala ya limpia no queda trabada. `pushBlock()` no deja que un bloque entre en el anillo exterior de su sala ni pise la placa `R`: así nunca tapa una reja, ni bloquea la entrada desde la sala vecina, ni deja el puzzle sin reinicio. La placa `R` está siempre en un claro con las cuatro casillas vecinas libres. Cartel `s` en D7 y D8 que explica la regla de cada sala.

La aldea tiene 5 casas `h` de 3×2: tres arriba (x=2-4, 6-8 y 16-18, filas 1-2) con la puerta al sur y dos abajo (x=2-4 y 16-18, filas 11-12) con la puerta al norte, hacia la plaza. `addHouse()` centra la puerta en la pared que mira a la plaza (`def.face`, solo el eje z: con un punto único las casas de los costados caían en la pared este/oeste) y devuelve la caja de la casa y la casilla de enfrente (`scr.houses`); el cuerpo va a `HOUSE_MAT` y la puerta a un bloque aparte, para que la ventana transparente nunca la tape.

**Transparencia de las casas:** `HOUSE_MAT` (`06c-village.js`) es el material estático con un `discard` tramado en un cilindro alrededor de la línea cámara→Pip (`HOUSE_U.uPip`, `HOUSE_U.uRad`), solo para lo que está entre la cámara y Pip. `updateHouseCut()` (`18-loop.js`) abre y cierra el radio según si alguna caja de `scr.houses` de una pantalla visible corta el segmento cámara→Pip (pies o cabeza): sin pases ni targets nuevos, y las sombras no cambian. La fuente `u` lleva el chorro y cuatro gotas como mallas sueltas dentro de un grupo escalado (`scr.fountain`, `animateFountain()` en `18-loop.js`, también para las pantallas vecinas).

**Decoraciones y animales de la aldea:** `VILLAGE_DECOR` (`06c-village.js`) lista las piezas estáticas de la pantalla `V` como `[tipo, x, z, cuartos de vuelta]`; `addDecor()` las funde en el `Builder` de la pantalla y agrega una caja sólida por pieza a `scr.props`, que `enterScreen()` (`09-screens.js`) suma a `S.solids`. No cambian las casillas del mapa, así que las partidas guardadas siguen valiendo. Los animales (`VILLAGE_ANIMALS`, `buildChicken()` y `buildCat()` en `04-models.js`, `updateAnimal()` en `18-loop.js`) caminan dentro de un círculo propio sobre pasto, chocan con lo sólido y no bloquean a Pip: no son enemigos ni tienen interacción.

Banderas nuevas: `tomas` (primera charla con Tomás, con `quest` activo), `lia` (primera charla con Lía, con `tomas` activo) y `encargoDone` (encargo de Bruna: 30 monedas por un contenedor de corazón, con `quest` activo). Son booleanas: el guardado las persiste sin cambios.

`validateScreens()` corre antes de construir el mundo y corta el arranque con un mensaje en pantalla si el mapa no es de 20×15, hay un carácter desconocido, un cartel sin texto, un NPC sin `NPCS`/`TALK`, dos pantallas en la misma celda o fuera de la grilla, una casilla de borde que da a una celda sin pantalla o a un sólido fijo de la vecina, no hay exactamente una `P`, o no hay exactamente una pantalla con `hasSeal` con su casilla `X`.

## Cómo agregar un enemigo

Modelo en `src/js/04-models.js`, función de comportamiento y una entrada en `ENEMY_TYPES` (`src/js/13-enemies.js`): `build`, `update`, `r`, `hp` y, si hace falta, `spin`, `guard`, `split`. El número de la entrada es su carácter en el mapa; la validación lo toma solo.

Los modelos usan los helpers de `src/js/03-geometry-materials.js`: `partGeo(clave, fn)` fusiona con el `Builder` las partes rígidas en una geometría con colores por vértice y la cachea por clave (se construye una sola vez y la comparten todas las instancias), `piece(geo, material, x, y, z)` crea la malla y `enemyMat()` da el material del enemigo (uno por instancia, en la lista `mats` que usa `glow`). Solo van sueltas las partes que anima `update`: `eyes`, `legs`, `wingL`/`wingR`, `footL`/`footR` y, en el arquero, `bow` y `arrow` (además de los brazos y las piernas de `buildPerson`).

Ojo con las mallas cuyo `scale` anima `update` (`mouth`, `capM`): `scale.y` es un valor absoluto, así que su geometría tiene que estar en tamaño unidad.

Pip y los NPC siguen el mismo criterio que los enemigos: `buildHero()` y `buildPerson()` (`src/js/04-models.js`) usan `partGeo` + `piece` + `enemyMat()` para fusionar cada parte rígida en una geometría con colores por vértice cacheada por clave (`hero-*`, `person-<json de la variante>`), compartida entre instancias. Quedan sueltas solo las partes que anima `animatePlayer()` / `animateNpc()`: piernas, brazos, ojos (un grupo para el parpadeo), cola de la bufanda, espada, escudo y el arco del golpe. La hoja de la espada y el aro del escudo siguen con su propio material `blade` (sin color por vértice), que es el que recolorea la mejora (`p.blade.color.set(0x9fe8ff)`); el oro va en un segundo material metálico. Pip pasó de 53 a 17 mallas y cada NPC de ~24 a 6-7.

## Mazmorra como templo antiguo

Toda la mazmorra (D1–D12) se construye como un templo antiguo; ya no hay marca por sala ni código del estilo azul anterior (muros, piso, antorchas y puerta). Todo es procedural y va fusionado en el `Builder` de la pantalla, sin luces ni pases nuevos. Cada sala usa la semilla de su pantalla para variar medallón (1 o 2, tres motivos, en un claro del piso y lejos de placas S/R, bloques, cofres y llave), estatuas, enredaderas y roturas. Las salas de jefe (D5 y D6) usan el mismo templo con el piso despejado (sin medallón ni musgo, pocas grietas) y la luz del tema `boss` mientras el jefe vive; con el jefe vencido pasan al tema de mazmorra, que ahora es cálido (sin tinte azul). La reja G, el bloque B y la base de las placas S/R son de piedra oscura con oro para leerse sobre la arenisca:

- **Muros:** `templeWall()` levanta un núcleo oscuro (que asoma en las juntas), hiladas de sillares con la junta vertical alternada y algún sillar faltante, filete dorado y dos lajas de cornisa por casilla; el muro norte es más alto (2,0) que los laterales (1,5) y el sur (0,45). `templeRuin()` agrega un sillar tumbado y cascote. Las casillas `#` del interior son columnas (`templePillar()`): plinto, basa, fuste estriado con collar dorado y capitel; las que miran a la cámara quedan quebradas, con corte irregular y tambores caídos dentro de la misma casilla.
- **Norte:** `templeStatue()` pone un guardián en nicho en las dos casillas que flanquean la puerta `D` y `templeRelief()` un relieve en las columnas `x % 3 === 1` libres. `templeVines()` baja enredaderas y raíces por las caras de los muros. Nada sale de la casilla sólida más de 5 cm, así que mapa y colisión no cambian.
- **Piso:** `makeFloor()` pinta losas grandes en aparejo alternado, dos medallones, una greca perimetral, grietas y musgo en juntas y rincones.
- **Braseros:** `templeBrazier()` reemplaza la antorcha por un brasero de pie en un nicho del muro: pie, vástago, cuenco de bronce con brasas, dos llamas que laten (`FLAME_GEO`, animadas en `animateWorld()` de `18-loop.js`) y un plano aditivo cálido sobre el piso (`POOL_MAT`). La puerta `D` usa `makeTempleDoor()` (misma forma que `makeDoor()`, en arenisca con herrajes dorados) y el arco de salida de D1 va en la misma piedra. Paleta: arenisca cálida en muros y columnas, piso más oscuro, oro y turquesa en medallones, cornisa y relieves, y musgo verde.
- **Medición:** `__game.info()` da draw calls y triángulos del frame y `__game.newGameMs()` cuánto tardó el último `newGame()`.

## Cómo probar a mano

No hay tests automáticos. Pasos:

1. `node build.mjs`: corta con error si hay nombres duplicados o sintaxis rota.
2. Servir `dist/` por HTTP (el manifest y el service worker no funcionan con `file://`): por ejemplo `npx serve dist` o `python -m http.server -d dist 8000`.
3. No hace falta internet: Three.js sale de `dist/three.module.min.js`. El `pip-hollow-king.html` suelto abierto con file:// sí baja Three.js del CDN.
4. Recorrido: hablar con la Anciana Marla → entrar al Viejo Hollow → encontrar la llave → abrir la puerta → vencer al Rey Gloomcrown. El HUD muestra el objetivo actual.
5. Atajos desde la consola: `__game.internals` expone `nearestFree`, `freeAt`, `addItem` y `openSeal` para las pruebas automáticas; `__game.tp('D5', 10, 7)` salta a la sala del jefe (pantallas `V`, `F1`–`F5`, `D1`–`D12`), `__game.S` expone el estado y `__game.tick(dt)` avanza un paso.
6. Para el táctil: emular un dispositivo en las DevTools y recargar.

## Vista 16:9 y controles táctiles

- En horizontal el escenario es 16:9 lo más grande que entre; en vertical sigue 4:3 arriba con los controles abajo. `resize()` (`src/js/18-loop.js`) calcula el ancho 4:3 de siempre (`w43`) para `--u` y para el tope de píxeles, y el ancho real para el `stage` y `camera.aspect`.
- `fitCamera()` (`src/js/02-renderer-post.js`) sigue ajustando la distancia con aspecto 4:3: la pantalla se ve entera y del mismo alto, y el ancho que sobra muestra entorno. La cámara usa esa distancia solo como base: en juego se acerca con `ZOOM_PLAY` y en conversación con `ZOOM_TALK` (`src/js/01-constants.js`).
- `updateCamera()` (`src/js/18-loop.js`) sigue a Pip con suavizado exponencial; con `S.cam.snap` (teletransporte: `tp`, continuar, reaparecer, `enterScreen` instantáneo) salta con él. El paneo entre pantallas ya no existe: al cruzar un borde cambia `S.screen` y la cámara sigue a Pip. El tilt-shift queda al 30 % del valor original.
- `showOnly()` (`src/js/09-screens.js`) deja visibles la pantalla actual y sus ocho vecinas (todas proyectan sombra: así no se prenden ni apagan al cruzar); lo que no entra en cámara se descarta por bloque. Sus NPC e ítems se siguen animando en `animateWorld()`.
- **Mundo continuo:** los enemigos (y el jefe) de cada pantalla se crean cuando la pantalla pasa a ser vecina (`populate()`) y se quitan cuando deja de serlo (`depopulate()`). En las vecinas están quietos en su sitio (`idleEnemy` / `idleBoss`: respiran y parpadean, no persiguen, no dañan y no reciben golpes); al pasar a ser la actual son los mismos objetos y hay 0,6 s de gracia (`S.grace`) antes de que algo pueda dañar. Al salir de la actual los vivos siguen donde estaban y los muertos se borran de la lista; `populate()` no vuelve a crear los spawns que están en `S.dead`.
- **Bordes abiertos (filas 4 y 5):** los bordes interiores entre `F3`, `F1`, `F2`, `F4`, `V` y `F5` ya no tienen muro: son pasto o camino, con árboles, arbustos y rocas sueltos una o dos casillas adentro. El perímetro del mundo y las filas 0 a 3 (mazmorra) siguen cerrados, y el paso `F3` → `D1` sigue siendo el único: sello `X`, puerta `D` con llave, reja `G` del puzzle de `D2` y sala del jefe siguen sin poder saltearse. `validateScreens()` sigue exigiendo que una casilla pasable de borde dé a una pasable de la vecina, así que no se pueden poner sólidos sobre la costura.
- **Caminos y carteles del exterior:** la ruta principal mide 3 casillas de ancho en todo su recorrido: sale de la aldea por el norte (`V` fila 0, x9–11), sube por `F1` (x9–11, filas 6–14), cruza `F1` hacia el oeste por las filas 6–8 y en `F3` sigue por las filas 6–8 hasta x9–11 y sube por x9–11 (filas 2–8) hasta el sello `X` de (10,1), frente a la boca. Los senderos secundarios son de 1 casilla: oeste `F3` (x10, filas 9–14) → `F4` (x10, filas 0–7, y fila 7 hacia el este) → plaza de `V` por (19,7); este `F1` (fila 7, x12–19) → `F2` (fila 7 x0–6, columna 6 filas 8–13, fila 13 x6–9) → `F5` (x9 filas 0–2, fila 2 x4–9, columna 4 filas 3–7, fila 7 x0–4) → plaza de `V` por (0,7). La plaza de `V` solo abre una casilla por lado (fila 7). Dos senderos laterales nuevos, de 1 casilla y con un par de rocas `r` como pista en la entrada: `F2` fila 13 (x10-13) hasta el cofre de (14,13), y `F5` fila 2 (x10-13) + columna 13 (filas 3-8) hasta el cofre de (13,9), al borde de la laguna. Carteles (uno por pantalla, alcance 1,35 casillas, ninguno a menos de 2 casillas de un borde): `F1` (12,8) en el cruce —OESTE el Viejo Hollow, ESTE Bosque Profundo, SUR la aldea—, `F3` (12,2) en la entrada del Hollow, `F5` (5,7) en la bifurcación del sendero —NORTE Bosque Profundo, OESTE la aldea— y `V` (12,3).
- **Costura del piso:** `makeFloor()` (`src/js/06b-terrain.js`) pinta el pasto en coordenadas de mundo: el color base sale de `villageMix()` (1 dentro de la aldea, se apaga en 7 casillas hacia el bosque) y las manchas salen de una grilla de 56 px con semilla por celda, así que dos pantallas vecinas abiertas se funden sin línea. Los caminos siguen por pantalla; la arena no: sale de `drawShore()`.
- **Enemigos y bordes:** `updateEnemies()` (`src/js/13-enemies.js`) recorta a cada enemigo a su propia pantalla después de moverlo, así que ni el retroceso por golpe ni las crías de araña cruzan, y ninguno entra a la aldea. Los murciélagos ya estaban limitados por `batMove()`.
- **Uso a ambos lados de un borde:** `swordHit()` (`11-player.js`), `updateItems()` (`10-items.js`), `updateInteraction()` (`15-interaction-dialogue.js`) y `S.solids` (`09-screens.js`) recorren todas las pantallas visibles (la actual y sus vecinas), no solo la actual: arbustos, ítems, carteles, cofres, NPC y bloques funcionan igual de un lado o del otro. Límite: el alcance de interacción es 1,35 casillas y ningún cartel está a esa distancia de un borde, así que un cartel solo se lee desde su propia pantalla.
- **Borde con histéresis:** `S.screen` cambia recién cuando Pip está a más de `EDGE` (0,8 casillas) dentro de la celda nueva (`update()` en `18-loop.js`), así oscilar sobre el borde no la cambia cada frame. Pip no recibe empujes y la cámara sigue igual.
- **Luz y fondo:** `setLook()` / `applyLook()` (`src/js/09-screens.js`) interpolan luces, fondo y color del piso entre el aspecto actual y el tema de la pantalla nueva durante `LOOK_T` = 0,6 s (con `enterScreen` instantáneo — `tp`, continuar, reaparecer — se aplica de una). La aldea y el bosque comparten música (`song: 'village'`), así que cruzar entre ellas no toca el audio. Al entrar o salir de la mazmorra la música baja, cambia y vuelve a subir (`Sound.play` en `05-audio.js`). `__game.look()` expone el avance y los valores actuales.
- `buildOutskirts()` (`src/js/06f-build-screen.js`) llena las celdas vacías alrededor de la grilla con pinos (bosque y aldea) o con la misma roca maciza de la mazmorra, en bloques igual que las pantallas. Cerro, costados y tierra del sur son relieve (`relief()`), no cajas: `relief()` arma una grilla con color por vértice, altura y color función del punto del mundo, con faldón hasta el suelo en el borde (`skirt` 1: el borde sur, 2: los cuatro) y `Builder.raw()` la agrega a los bloques. `rockH` / `rockC` dan el relieve y los estratos de esa roca; al sur va más baja (`earthH`) para no tapar a Pip. `cliffTop(x)` da la línea de cresta del acantilado y la usan tanto `cliffWall()` como el cerro, para que siempre se encuentren. `cliffWall()` es la cara del acantilado: una grilla vertical desplazada en profundidad, con vértices propios por faceta (sombreado plano), estratos por color de vértice, cejas de pasto, piedras al pie y rocas adosadas; en la pantalla con paso (`rows[0].indexOf('.')`) deja abierto el hueco de la boca de cueva. `GEO.lump` (`03-geometry-materials.js`) es una roca baja de 56 triángulos para piedras, matas y copas.
- **Agua:** `landField()` / `landTex()` (`src/js/06d-water.js`) arma una vez la máscara tierra/agua de todo el mundo (480×480, desenfocada dos veces); `WATER_MAT` la muestrea en coordenadas de mundo, así que orilla, espuma y profundidad son continuas entre casillas y pantallas y las esquinas salen redondeadas. `makeWater()` cubre las casillas de agua más un margen de una casilla y el shader descarta lo que es tierra. Las colisiones siguen siendo por casilla.
- **Arena:** `shoreField()` (`src/js/06d-water.js`) saca de la misma máscara una transformada de distancia (16 muestras por casilla) hasta la orilla del agua, y `drawShore()` pinta en el piso la franja de 0 a ~0,3 casillas desde esa curva, con un borde apenas irregular y suave contra el pasto. Solo se pintan las casillas que tocan agua (la arena no llega a 0,4 casillas de la orilla), así que las pantallas sin agua no recorren el canvas píxel a píxel. Como el campo es global, el ancho es el mismo en rectas, esquinas y diagonales, y sigue entre pantallas. La fuente de la aldea no lleva arena (el agua llena su marco de piedra).
- **Ítems y objetos:** `makeItemMesh()` devuelve un grupo con halo oscuro en el suelo, un cuerpo que flota y gira (`animateItem()` en `10-items.js`, también llamada desde `18-loop.js`) y un destello aditivo que solo se dibuja durante su pulso. Cada tipo de ítem, el cofre, el cartel, la puerta y el bloque son una geometría fusionada con colores por vértice cacheada con `partGeo` y compartida; las placas `S` y `R` comparten una base de piedra (`plateBase()`). No cambian radios, alcances, posiciones ni ids.
- **Cofre:** `makeChest()` (`04-models.js`) arma dos geometrías fusionadas y compartidas: `chestBase` (cuerpo hueco de tablas con esquineros de hierro, flejes dorados, cerradura con ojo a caballo de la unión y el tesoro amontonado adentro) y `chestLid` (media caña propia de `barrelGeo()` con testeros planos de `halfEndsGeo()`, flejes que siguen la curva y el interior hueco). La tapa es un grupo con la bisagra en el borde trasero: `animateWorld()` (`18-loop.js`) la lleva a `-1.9` rad al abrir y el destello solo se ve con el cofre cerrado. Colisión, alcance, posición y contenido no cambian.
- **Bloques:** `Builder.buildChunks(CHUNK)` (`src/js/03-geometry-materials.js`) parte el decorado estático de cada pantalla en mallas de 5×5 casillas (`CHUNK` en `01-constants.js`) para que el frustum culling descarte lo que no se ve, también en el pase de sombras. Pasto y flores van en bloques de 10 casillas (`chunked()` en `06d-water.js`); piso y agua siguen siendo una malla por pantalla. Las partes del `Builder` se guardan como geometría compartida + transformación + color y se hornean una sola vez en `bakeParts()` al armar cada bloque, sin clonar geometrías intermedias.
- Píxeles: `pr = pixelRatio * min(1, sqrt(1.15 * w43 * h43 / (w * h)))`, así el render target no pasa en más de 15 % los píxeles de la vista 4:3. La bajada automática por FPS sigue igual.
- Táctil: `layoutTouch()` centra palanca y botones en la franja libre al costado del escenario si entran; si no, los pega al borde con `opacity:.6` (`#touch.over`) y respeta `env(safe-area-inset-*)`. Con el diálogo abierto los controles se ocultan (`#touch.dlg`) para no tapar el cuadro.


## Zonas del bosque

Cada pantalla del bosque tiene identidad propia y la dificultad sube con la distancia a la aldea. Los enemigos son los mismos de siempre: solo cambia el tipo por zona (la cantidad por pantalla no cambio).

| Pantalla | Zona | Enemigos |
|---|---|---|
| `F4` (oeste, junto a la aldea) | bosque abierto: pocos arboles, claros anchos, arbustos y tocon | solo `1` (sapo) y `4` (murcielago) |
| `F1` (centro) | cruce con laguna chica; arbustos espesos alrededor de la bellota de (17,1) | `1`, `2` (carnero), `3` (arquero) |
| `F2` (este, norte) | laguna grande; cofre de (14,13) con sendero y claro con rocas | `1`, `2`, `3` |
| `F5` (este, sur) | orilla de la laguna; cofre de (13,9) con sendero; arboles ralos al sur | norte (filas 0-8) `1`, `2`, `3`; sur (filas 9-14) solo `1` y `4` |
| `F3` (acceso al Hollow) | arboleda densa, mas apretada al norte; rocas `r` como mojones junto al camino del sello | `2`, `3`, `5` (escudero), `6` (arana) |

Ningun enemigo queda sobre la ruta principal (filas 6-8 de `F3`/`F1`/`F2` ni la columna x9-11). Las posiciones de cofres, bellotas, llave, carteles, NPC y sello no se movieron.

## Zonas: afuera y adentro

El mundo se divide en dos zonas: **afuera** (aldea y bosque, `kind` distinto de `'dungeon'`) y **adentro** (mazmorra y jefe). `zoneOf(scr)` (`src/js/06f-build-screen.js`) devuelve 1 para la mazmorra y 0 para el resto, y `showOnly` (`src/js/09-screens.js`) solo muestra las pantallas vecinas de la misma zona.

- **El acantilado es el borde.** Las casillas `#` de la fila norte de F3, F1 y F2 (`def.sz === 4 && z === 0`) se dibujan con `addCliff`: tres estratos de roca y tierra fuera de línea, pie oscuro, pasto colgando arriba, un saliente y piedras caídas al pie. La cumbre sigue hacia el norte en escalones de 2x2 con parches de pasto irregulares, rocas y pinos (`buildOutskirts`, grupo `S.scenery.out`), y el acantilado se prolonga por las celdas de los costados.
- **Boca de cueva** en la columna del paso de F3 (x=10): arco continuo de 13 piedras de 3 casillas de ancho por 2,3 de alto, interior negro con profundidad, piso de tierra y roca encima (`buildOutskirts`). El sello (`case 'X'`) se dibuja a escala 2,3x1,4 para tapar la boca. Las dos casillas pegadas a la entrada en F3 (fila 1, columna 9 y fila 2, columna 8) son rocas `r`: misma colision, nada tapa la boca.
- **Desde adentro** (`S.scenery.in`) las celdas vacias son roca maciza, al sur hay tierra oscura baja (no tapa a Pip) y la salida de D1 es un arco de piedra bajo con luz calida que se derrama en degrade sobre el piso (plano aditivo, sin luces nuevas).
- **Cruce:** al pasar el borde entre zonas, `update` no cambia de pantalla: arranca `S.fade` y `stepFade` (`src/js/18-loop.js`) congela a Pip, oscurece a negro 0,35 s, cambia zona, luz, fondo, musica y camara con la pantalla en negro, deja a Pip 0,9 casillas adentro del otro lado y suelta las teclas; despues 0,35 s de vuelta. Con el sello cerrado no se llega a la boca.
- Cargar partida, reaparecer y `__game.tp` usan `enterScreen(scr, true)`: zona correcta, sin fundido.

## Despliegue

El juego se publica en Cloudflare Pages: <https://pip-follow-king.pages.dev>.

- **Proyecto:** `pip-follow-king` (cuenta Sebas), rama de producción `master`, conectado por Git al repo `sebasechazu/pip-follow-king`.
- **Build:** comando `node build.mjs`, directorio de salida `dist`, raíz `/`, variable `NODE_VERSION=20` (producción y preview).
- **Cómo se dispara:** cada push a `master` corre el build y publica `dist/` (los PR, como preview). También se puede publicar a mano subiendo `dist/` con un deploy directo.
## Muestra

Con `?muestra` en la URL el juego no muestra el título: abre una galería de piezas (`src/js/19-muestra.js`), con su propia escena y cámara sobre el mismo renderer. Sin el parámetro el juego arranca igual que siempre. El arranque se desvía en `18-loop.js` (`MUESTRA_ON`) y `frame()` dibuja la galería en lugar del mundo.

- **Piezas:** el array `MUESTRA = [{ nombre, texto, build }]`. `build()` devuelve un `Object3D` (que gira sobre el pedestal; si trae `userData.update(t)` se anima) o una función `(g, W, H)` que dibuja un plano 2D en un `<canvas>` a pantalla completa.
- **Para agregar una pieza:** una entrada más en `MUESTRA`; si es un modelo nuevo, va en `src/js/04b-models-regiones.js` con `partGeo` + `piece` como los demás. No hace falta tocar `shell.html`: la galería crea su propio HTML.
- **Controles:** botones HTML Anterior / Siguiente (siempre visibles, también las flechas), zoom con + / − y la rueda del mouse. Andan con el dedo en un teléfono horizontal. En cada pieza se muestran solo los botones que hacen algo: + / − se ocultan en las piezas sobre el juego real y **Ver ataque / Ver reposo** solo aparece en las piezas de enemigos y jefes.
- **Modelos de las regiones** (`04b-models-regiones.js`): `buildPortal(color)` es una puerta redonda (anillo de 24 dovelas sobre una base corta, gema arriba; con `null` queda cerrada, con el centro de piedra oscura), `buildFuenteCruce(encendidas)`, `buildTablon()` y `buildMojon(color)`; los colores están en `REGION_COLORS` y `REGION_ORDER` (norte, este, oeste, sur). La fuente de la galería tiene su propio modelo (`fuenteMuestraGeo`: pretil de piedra gris-beige, agua hundida, columna central y gemas) y el juego sigue con la suya (`fountainGeo` en `06c-village.js`).
- **Enemigos de las regiones** (`04b-models-regiones.js`): `buildMono`, `buildSerpiente`, `buildEscarabajo`, `buildMomia`, `buildPinguino`, `buildLobo`, `buildGaviota` y `buildPulpo` devuelven `{ root, g, eyes, mats, pose }`. `pose(t, a)` anima el reposo con el reloj `t` y el ataque con `a = { on, t }` (si ataca y su reloj). En la galería quedan en reposo y solo cambian con el botón **Ver ataque** / **Ver reposo**, que alterna al tocarlo (nunca solo). `window.__muestra` (`show`, `atk`, `conSapo`) es para las capturas.
- **Jefes, personajes y ropa nueva** (`04b-models-regiones.js`, al final de `MUESTRA`): `buildEscorpion`, `buildOso` y `buildCangrejo` devuelven `{ root, g, eyes, mats, pose }` como los enemigos y son del tamaño del Rey sapo; `buildTula`, `buildKadir`, `buildIvo` y `buildMarina` son `buildPerson` con un accesorio aparte. La ropa nueva de Pip (`turbante`, `gorro-piel` y `sombrero-capitan` en `part('hat')`; `capa-arena`, `capa-blanca` y `capa-azul` en `CAPE_COLORS`, que tiñe la capa según la ropa) solo se ve en la galería: no está en la tienda ni en el guardado.
- **Dioramas de región (M4):** las cuatro últimas piezas de `MUESTRA` (`diorama: true` con su `region`) son un pedazo de 6×6 casillas de cada región: `buildDiorama(region, d)` (`19-muestra.js`) arma el piso, el decorado, a Pip con la ropa de la región y un enemigo suyo. Se miran con la cámara del juego (`TILT` 56°, `FOV` 28, sin girar): `stepMuestra()` usa la distancia que `muestraFitDiorama()` calcula para que entre el diorama entero, y la luz de cada región (`REGION_LUZ`: hemisférica, sol y fondo) reemplaza la de la galería. El piso lo pinta `pintarSueloRegion(g, region, N, px, seed)` sobre un canvas como el del juego (`REGION_PISO`: base, claro y sombra de cada región) y el decorado lo pone `decorRegion(B, region, N, rnd)` en un `Builder`, igual que el del juego: palmeras y árbol de hoja ancha, helechos, lianas, flores y charco (selva); cactus, rocas, huesos, vasija y un pedazo de pirámide (desierto); pinos nevados, rocas con hielo y el parche de hielo liso (nieve); palmeras bajas, conchas y muelle (costa). El agua de la costa usa el shader del juego (`waterMat(1)`) con su propia máscara de tierra (`buildAguaCosta`) y el hielo es una malla con material propio (`buildHieloParche`). Las capturas están en `docs/muestra/m4-*.png`.
- **Piezas sobre el juego real** (`juego: true` en la entrada de `MUESTRA`; `mapa: true` para el mapa grande): `muestraJuegoSet()` llama a `newGame()`, pone a Pip en la plaza, muestra el HUD real (y los controles táctiles) y `stepMuestra()` dibuja el mundo con el mismo pase que la partida. Encima muestra el minimapa y el panel del mapa grande **del juego** (`mmSet('mini')` / `mmSet('mapa')`, en `16b-minimapa.js`): el minimapa de la región del centro (3×3, pegado a la esquina de arriba a la derecha y semitransparente) o el panel del mapa grande (80 % del alto del escenario). La pieza pone `S.visited = ['V','F1','F3','F4']` y abre el portal norte, para que se vea lo mismo que en la partida. Al salir de la pieza se oculta el minimapa (`mmSet('off')`) y el HUD. Las capturas están en `docs/muestra/`.
- **Menú desplegable:** lo arma el juego (`#mmmenu` en `src/shell.html`, con los botones reales `#pbtn`, `#full` y `#mute` en `#mmdrop`): un botón `#mmbtn` a la izquierda del minimapa que los despliega hacia abajo; se cierra al elegir uno o al tocar afuera. En la galería el CSS de `startMuestra()` lo esconde en las piezas que no son del juego (`body.muestra:not(.juego)`).

- **Historia y ruta pacífica (M5):** las ocho últimas piezas de `MUESTRA` (`19-muestra.js`). Los modelos nuevos están en `04b-models-regiones.js`: `buildCasaPip` (la habitación con piso de madera, paredes bajas al fondo y a un lado, las dos camas —la del papá con la manta corrida y arrugada, cayendo al piso, y la almohada ladeada—, la ventana con la luz de la mañana y la mesa con la espada, el escudo y la nota), `buildPapaPip` (un `buildPerson` con barba canosa, chaleco, pañuelo azul y morral), `buildPistasPapa` (pañuelo de tela doblado con borde y lunares, brújula y página de la nota; el paño lo arma `geoTela`, un abanico de triángulos con color por vértice), `buildGarrote` y `ponerGarrote` (el garrote en la mano de Pip, en el lugar de la espada), `buildCuencoPienso` y `buildArbolPienso` (el pienso y el árbol), y `PORTAL_CENTRO` (el violeta del portal del centro, distinto de los cuatro de las regiones). Las piezas: `buildRutaPacifica` (el mono dormido con la Z, comiendo el pienso y pacificado con la aureola verde, los tres lado a lado), `buildPiensoPieza` y `buildPlazaCentro` (la plaza con la fuente de las 4 gemas encendidas y el portal del centro, con Pip mirándolo). Las de la casa, las pistas, el pienso y la plaza son `diorama: true` sin `region`: usan la cámara del juego (fija, sin girar) y la luz de la galería, no la de su región. Las capturas están en `docs/muestra/m5-*.png`.
- **El silbato del papá (M6):** `buildSilbato()` (`04b-models-regiones.js`) arma un silbato de metal con su cordón de cuero. Es el cuarto objeto de la pieza "Las pistas del papá" (que ahora son un pañuelo, una brújula, una página de la nota y el silbato, uno por región) y el texto de la pieza lo nombra.
- **Ropa exclusiva de la ruta pacífica (M6):** las cuatro últimas piezas de `MUESTRA` (`19-muestra.js`), una por región, con Pip puesto: `corona-hojas` + `capa-hojas` (selva), `tocado-plumas` + `capa-bordada` (desierto), `capucha-astas` + `capa-celeste` (nieve) y `diadema-coral` + `capa-agua` (costa). Los sombreros son ramas nuevas de `part('hat')` (`04-models.js`) y las capas, entradas nuevas de `CAPE_COLORS` (`04b-models-regiones.js`), que ahora aceptan un tercer color: el borde de la capa (hilo dorado en la bordada, pelo en la celeste). `capeGeo()` aplica ese borde en el bajo y en los dos bordes de adelante. Como las prendas de M3, solo se ven en la galería: no están en la tienda ni en el guardado. Las capturas están en `docs/muestra/m6-ropa-pacifica.png` (las cuatro, de frente y de espalda) y `docs/muestra/m5-pistas.png`.
- **Cambio de arma, en juego (M5):** la pieza con `arma: true` agrega el botón `#bW` al grupo de botones táctiles (`#pads`), arriba de `#bC`: no pisa a ningún otro control y deja libre el lugar del botón de dash. Al tocarlo, Pip cambia entre espada y garrote (`ponerGarrote` engancha el garrote donde va la espada) y el ícono del botón cambia con el arma. El botón solo existe en esa pieza: sin `?muestra` no hay nada de esto en el juego.
- **Caché:** `pwa/_headers` (el build lo copia a `dist/_headers`) marca `Cache-Control: no-cache` para `/sw.js` e `/index.html`, así el service worker y la página se actualizan en cada deploy.
## Centro de 3×3 y portales (1a)

- **Las 9 pantallas del centro:** `F3`, `F1`, `F2` (fila de arriba), `F4`, `V`, `F5` (del medio) y `F6`, `F7`, `F8` (de abajo). Las tres nuevas van al final de `SCREENS` (`src/js/06a-screens.js`), así que los índices (semilla del aspecto) de las anteriores no cambian. La aldea `V` ya no tiene muro al sur: la fila 14 es pasto con el camino en las columnas 9 a 11.
- **Portales:** una casilla `O` (sólida) por portal: norte en `F1` (10,1), al pie del acantilado; oeste en `F4` (0,7); este en `F5` (19,7); sur en `F7` (10,14). El modelo es `buildPortal(color)` de `04b-models-regiones.js`: cerrado (gema gris, sin remolino) y abierto (gema y remolino del color de su región); `setPortal()` cambia el aspecto al abrirse. Los mojones (`buildMojon`, casilla `j`) van en la salida de la aldea: norte (8,0), oeste (0,6), este (19,6) y sur (8,13).
- **Cruces:** la tabla `CRUCES` (`06a-screens.js`) dice qué casilla de qué pantalla dispara el fundido y dónde aparece Pip: `F1` (10,1) → `D1` (10,13) y `D1` (10,14) → `F1` (10,2). Pip dispara el cruce al pisar la casilla de salida o al mirar la del portal (`p` es la distancia de la sonda). Un portal apagado muestra "Este portal está apagado." y no se cruza.
- **La cueva y el sello ya no existen:** `F3` es bosque común y el acantilado tiene el hueco del portal norte (`buildOutskirts` usa la columna del portal, no una fija). Hablar con Marla abre el portal norte (`openPortal`), que es lo que reemplaza al sello.
- **Guardado:** el campo `seal` del estado de la región centro es ahora "portal norte abierto": al cargar, si `regions.centro.seal` es `true` o `S.flags.quest`, el portal se abre (`applyRegionState`). Una partida guardada en `F3` o en el templo carga en un lugar válido: la casilla guardada si está libre y, si no, la más cercana (`nearestFree`).
- **Misiones:** `MISSIONS` (`16-ui-hud.js`) ahora dice "Hablá con Marla", "Cruza el portal verde, al norte", "Buscá la llave pequeña", "Abrí la puerta del templo" y "Venció al Rey Gloomcrown".

## Regiones separadas (0b)

- `SCREENS` (`src/js/06a-screens.js`) sigue en el mismo orden (el índice es la semilla del aspecto) y cada pantalla lleva `region`. `REGION_SCREENS` define qué pantallas van en cada región (`centro`: F3, F1, F2, V, F4, F5; `norte`: D1–D12) y `REGIONS` arma la grilla de cada una (`cols`, `rows`, `z0`). Para agregar `este`, `oeste` o `sur`: una entrada más en `REGION_SCREENS`.
- `GW` y `GH` (`01-constants.js`) son de la región armada. `armRegion(id)` (en `07-game-state.js`) suelta la anterior (`dropRegion()`: saca de la escena y libera geometrías, materiales y texturas que no son compartidas), recalcula `S.map` / `S.solid` y los campos de tierra/agua/orilla (`resetFields()`), arma solo las pantallas de esa región y su decorado (`buildOutskirts()` arma nada más la zona que la región tiene: la cueva del centro no tiene zona de adentro y el templo no tiene afuera).
- Lo compartido no se libera: `sharedRes()` (`07-game-state.js`) consulta en vivo `GEO`, `PART_GEOS`, `pmats`, `BUSH_GEOS`, `GRASS_GEO`, `FLOWER_GEO`, los anillos y los materiales de agua, humo y chorro (algunos de ellos se crean después de arrancar, por eso no se puede usar una lista fija).
- **Estado por región:** al soltar una región, `regionState()` guarda en `S.regionState` lo que se conserva de ella: cofres abiertos, puertas abiertas, sello roto, rejas resueltas, posición de los bloques, los arbustos que quedan en pie e ítems sueltos (monedas y corazones). `applyRegionState()` lo vuelve a aplicar al armarla de nuevo. Los enemigos muertos (`S.dead`) y los ítems permanentes (`S.taken`) son globales y no se tocan. Si el guardado no trae la lista de arbustos (guardado viejo), no se tocan: la lista vacía significa "no quedó ninguno en pie".
- **Guardado:** la v3 (ver "Datos guardados en el dispositivo") trae el estado completo de cada región (armada y no armada) en `regions`; la v2 se migra al leerla. Un guardado v2 viejo (sin `regions`) se reparte por región: los cofres, puertas y rejas van a la región de su pantalla y el sello al centro. Al cargar, la partida puede estar en otra región: `applySave()` arma esa y deja el estado de las otras listo para cuando se cruce.
- **Cruce:** entre el centro y el templo está la boca de la cueva de F3 (el sello `X` de (10,1), con la boca libre en (10,0)) y la entrada de D1 (10,14). En `update()` se mira la celda hacia la que apunta Pip: si es de otra región y su casilla de borde está libre, arranca el fundido a negro; en `stepFade()` se suelta la región anterior, se arma la otra con la pantalla en negro y Pip aparece 0,9 casillas adentro del otro lado. Con el sello cerrado no se cruza.
- `validateScreens()` valida cada región en su grilla; la `P` y el sello tienen que estar en el centro.
- La pausa muestra el tiempo de armado de la región (`regionMs`, también `__game.regionMs()`): "Región centro: armada en 265 ms".
- **Memoria:** con 5 idas y vueltas entre las dos regiones, `renderer.info.memory` no crece (120–122 geometrías y 4–5 texturas, estable). `__game.info()` da geometrías, texturas, draw calls y triángulos.
