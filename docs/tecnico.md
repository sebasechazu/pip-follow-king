# Pip y el Rey del Hollow — técnico

## Build: fuente vs. generado

`node build.mjs` toma `src/js/*.js` en orden de nombre, los concatena en un solo scope, valida que no haya nombres de función de nivel superior duplicados ni errores de sintaxis, reemplaza el marcador `/*@@JS@@*/` de `src/shell.html` y escribe `pip-hollow-king.html`. Después copia ese HTML a `dist/index.html` y todos los archivos de `pwa/` a `dist/` (la carpeta que se despliega).

| Tipo | Archivos |
|---|---|
| Fuente (se edita) | `src/shell.html`, `src/js/*.js`, `pwa/sw.js`, `pwa/manifest.webmanifest` |
| Generado (no se edita) | `pip-hollow-king.html`, `dist/` (los pisa el build), `pwa/icon-*.png` (los genera `node make-icons.mjs`) |

Los archivos de `src/js/` no son módulos: comparten scope, sin `import`/`export`.

## Archivos

| Archivo | Qué hace |
|---|---|
| `src/shell.html` | HTML, CSS y marcado del HUD, diálogos, título/fin y controles táctiles; registra el service worker y trae el marcador del JS. |
| `00-three-loader.js` | Carga Three.js 0.160.0 desde jsDelivr con unpkg de respaldo; muestra un mensaje si no hay conexión. |
| `01-constants.js` | Medidas (pantalla 20×15, mundo 60×60), cámara fija inclinada y helpers (`$`, `clamp`, `lerp`, `rng`, `angDiff`, `turn`). |
| `02-renderer-post.js` | Renderer WebGL, escena, cámara 4:3, luces y sombras, entorno PMREM y pase de posproceso tilt-shift. |
| `03-geometry-materials.js` | Geometrías y materiales compartidos, más el helper para fusionar mallas. |
| `04-models.js` | Modelos armados con primitivas: Pip, aldeanos, los seis enemigos, el jefe, ítems, cofre, cartel, reja, puerta, sello y bloque. |
| `05-audio.js` | Música y efectos sintetizados con Web Audio; `Sound.toggle()` silencia. |
| `06-world.js` | Las 11 pantallas (mapas ASCII, enemigos, objetos, NPC) y su construcción. |
| `07-game-state.js` | Estado `S`, efectos (partículas y anillos) y `newGame()`. |
| `08-collision.js` | Colisión de cajas contra la grilla de tiles y otros sólidos (`moveEnt`). |
| `09-screens.js` | Cambio de pantalla (`enterScreen`), paneo de cámara y limpieza de lo transitorio al salir. |
| `10-items.js` | Monedas, corazones y bellotas: aparición y recolección. |
| `11-player.js` | Movimiento de Pip, espada, escudo, daño e invulnerabilidad. |
| `12-push-block-puzzle.js` | Bloques empujables, placas interruptoras, rejas y placa que reinicia el puzzle. |
| `13-enemies.js` | Tabla `ENEMY_TYPES` (Gloop, Thornback, Puffcap, murciélago, escudero y slime), su comportamiento y los proyectiles. |
| `14-boss.js` | Rey Gloomcrown: salto, lluvia de esporas e invocación al 50 % de vida. |
| `15-interaction-dialogue.js` | Interacción (NPC, carteles, cofres, puertas, sello) y cuadros de diálogo. |
| `16-ui-hud.js` | HUD, objetivo, toast, pantallas de título y fin, `startPlay`, `restart`, `toggleMute`. |
| `17-input.js` | Teclado y controles táctiles. |
| `17b-save.js` | Guardado en `localStorage` (una clave con versión), carga de la partida, Continuar / Nueva partida del título y reaparición tras morir. |
| `18-loop.js` | Animación del mundo, cámara, `resize`, `tick`/`frame`, `update`, arranque y hook `window.__game`. |

## Datos guardados en el dispositivo

La partida se guarda en `localStorage`, en una sola clave con número de versión (`pip-hollow-king.save`, `SAVE_V`), desde `src/js/17b-save.js`.

| Se guarda | No se guarda |
|---|---|
| `flags` (menos `bossDead`), vida y vida máxima, monedas, bellotas, llave, nivel de espada, tiempo de juego | enemigos, arbustos cortados, corazones y monedas sueltos, el jefe (vuelve entero) |
| pantalla actual y casilla de entrada | |
| cofres abiertos, ítems permanentes ya recogidos (bellotas y llave), puerta abierta, sello roto, rejas resueltas | |

- **Guardado automático** (`saveGame()`) al cambiar de pantalla y en cada hito: ítem, cofre, puerta, sello, reja resuelta, charla con recompensa y compra. Si `localStorage` no está disponible o está lleno, el juego sigue igual, sin guardar.
- **Continuar / Nueva partida:** con partida guardada el título muestra dos botones `<button>` (Enter = Continuar, y una tecla cualquiera no pisa la partida); sin partida, el título queda como antes y arranca con cualquier tecla o toque. "Nueva partida" pide confirmación dentro de la página antes de borrar.
- **Al morir**, "otra vez" vuelve a la aldea con la vida llena y conserva monedas, bellotas, llave, mejoras, corazones, cofres abiertos y progreso (`respawn()`). **Al ganar**, la partida guardada se borra.
- **Ids estables:** cofres e ítems se identifican por id de pantalla + casilla (`tileId`), no por índice del array, así que agregar pantallas no invalida los guardados.
- **Datos inválidos** (JSON roto, otra versión, tipos equivocados, ids que ya no existen) se ignoran sin romper: `readSave()` devuelve `null` y el título arranca como si no hubiera partida; los ids desconocidos se descartan al cargar.

## PWA

- `pwa/manifest.webmanifest`: `display: fullscreen`, `orientation: landscape`, `start_url` y `scope` `./`, íconos 192 y 512.
- `pwa/sw.js`: caché `pip-v12`; estrategia red primero con respaldo en caché. Precarga `./`, `index.html`, el manifest y los íconos; también guarda la copia de Three.js del CDN. Al activarse borra las cachés con otro nombre y toma el control de la página.
- Si cambia el juego, hay que subir el nombre de `CACHE` en `pwa/sw.js` para que se descarten las copias viejas.

## Controles (`src/js/17-input.js`)

| Acción | Teclado | Táctil |
|---|---|---|
| Mover (8 direcciones) | WASD o flechas | Stick flotante en la mitad izquierda inferior |
| Espada | J o Espacio | Botón grande `bA` |
| Escudo (se mantiene) | K o Shift | Botón `bB` |
| Interactuar | E, Enter o L | Botón `bC` (se ilumina cuando hay algo cerca) |
| Silenciar | M o el botón ♫ del HUD | Botón ♫ |

En el título, sin partida guardada, arranca con cualquier tecla o toque; con partida guardada, Enter o el botón Continuar. En la pantalla de fin, Enter o Espacio reinician (tras morir, desde la aldea con la vida llena). La capa táctil aparece si el puntero es grueso o al primer toque; en ese primer toque se pide pantalla completa y orientación horizontal.

## Cómo agregar una pantalla

Se agrega una entrada al final del array `SCREENS` (`src/js/06-world.js`): el índice en el array es la semilla del aspecto (piso, árboles, arbustos), así que **no se reordenan ni se mueven las pantallas existentes**.

| Campo | Para qué |
|---|---|
| `id`, `sx`, `sz`, `kind` | Nombre, celda en la grilla de 3×4 y tema (`village`, `forest`, `dungeon`) |
| `map` | 15 filas × 20 caracteres |
| `sign` | Texto del cartel `s` (obligatorio si hay un `s`) |
| `chest` | `'heart'` o `'coins'` (por defecto, monedas) |
| `posts` | Columnas de los postes de piedra de la entrada, en la fila 1 |
| `hasSeal` | `true` en la pantalla cuyo sello abre `openSeal()` |
| `entered` | `true` en la pantalla que marca "entró al Hollow" |
| `torchX` | Columnas de antorchas de una mazmorra (por defecto `[4, 15]`) |

Caracteres del mapa: `#` muro/árbol, `.` pasto, `,` camino, `~` agua, `P` inicio (una sola en todo el mundo), `1` Gloop, `2` Thornback, `3` Puffcap, `4` murciélago, `5` escudero, `6` slime que se divide, `a` bellota, `k` llave, `c` cofre, `s` cartel, `t` árbol, `r` roca, `b` arbusto, `o` tocón, `h` casa, `f` cerca, `l` farol, `w` pozo, `m` cajas, `B` bloque, `S` placa, `R` placa de reinicio, `G` reja, `D` puerta, `X` sello, `M`/`N`/`O` NPC (cada uno necesita entrada en `NPCS` y `TALK`).

`validateScreens()` corre antes de construir el mundo y corta el arranque con un mensaje en pantalla si el mapa no es de 20×15, hay un carácter desconocido, un cartel sin texto, un NPC sin `NPCS`/`TALK`, dos pantallas en la misma celda o fuera de la grilla, una casilla de borde que da a una celda sin pantalla o a un sólido fijo de la vecina, no hay exactamente una `P`, o no hay exactamente una pantalla con `hasSeal` con su casilla `X`.

## Cómo agregar un enemigo

Modelo en `src/js/04-models.js`, función de comportamiento y una entrada en `ENEMY_TYPES` (`src/js/13-enemies.js`): `build`, `update`, `r`, `hp` y, si hace falta, `spin`, `guard`, `split`. El número de la entrada es su carácter en el mapa; la validación lo toma solo.

Los modelos usan los helpers de `src/js/03-geometry-materials.js`: `partGeo(clave, fn)` fusiona con el `Builder` las partes rígidas en una geometría con colores por vértice y la cachea por clave (se construye una sola vez y la comparten todas las instancias), `piece(geo, material, x, y, z)` crea la malla y `enemyMat()` da el material del enemigo (uno por instancia, en la lista `mats` que usa `glow`). Solo van sueltas las partes que anima `update`: `eyes`, `mouth`, `sprout`, `capM`, `mand`, `legs`, `wingL`/`wingR`, `footL`/`footR`.

Ojo con las mallas cuyo `scale` anima `update` (`mouth`, `capM`): `scale.y` es un valor absoluto, así que su geometría tiene que estar en tamaño unidad.

## Cómo probar a mano

No hay tests automáticos. Pasos:

1. `node build.mjs`: corta con error si hay nombres duplicados o sintaxis rota.
2. Servir `dist/` por HTTP (el manifest y el service worker no funcionan con `file://`): por ejemplo `npx serve dist` o `python -m http.server -d dist 8000`.
3. La primera carga necesita internet para bajar Three.js del CDN; después funciona sin conexión desde la caché.
4. Recorrido: hablar con la Anciana Marla → entrar al Viejo Hollow → encontrar la llave → abrir la puerta → vencer al Rey Gloomcrown. El HUD muestra el objetivo actual.
5. Atajos desde la consola: `__game.tp('D5', 10, 7)` salta a la sala del jefe (pantallas `V`, `F1`–`F5`, `D1`–`D5`), `__game.S` expone el estado y `__game.tick(dt)` avanza un paso.
6. Para el táctil: emular un dispositivo en las DevTools y recargar.
