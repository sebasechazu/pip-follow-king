# Etapas: cómo delegar la implementación

Complemento de [plan-regiones.md](plan-regiones.md): el plan dice **qué**; esto dice **cómo se le pasa a Mavis**. Escrito el 2026-12-10, antes de empezar a implementar. Los textos están en [textos.md](textos.md).

## Corrida única (decidido por el dueño el 2026-12-10)

- Se implementa **todo seguido**, de la 0a a la 8, sin frenar a esperar pruebas ni aprobaciones entre subetapas.
- Cada subetapa que cumple sus criterios se commitea y pushea **directo a `master`**. La que no los cumple no se sube: se corrige antes de seguir.
- Las dudas menores las decide Claude y las anota al final de este archivo. Solo se frena si hay riesgo de perder la partida guardada o si algo del plan resulta imposible.
- Al terminar cada subetapa se marca en la tabla (✔), para poder retomar en otra conversación.
- Público de 5 a 12 años. Dificultad **media, como hoy** (decidido).

## Reglas de cada tarea

- Una subetapa (0a, 0b…) = una tarea de Mavis en sesión nueva. Si pasa de unos 40 pasos, se vuelve a partir.
- El prompt lleva: la subetapa, las secciones del plan que le tocan, los archivos, los criterios y los comandos. Mavis no ve esta conversación.
- Mavis lee `AGENTS.md` y `docs/tecnico.md`, y mantiene `tecnico.md`. No commitea ni pushea.
- Criterios comunes, además de los propios: `node build.mjs` sin errores; consola limpia jugando y con `?muestra`; `CACHE` de `pwa/sw.js` una versión arriba; nada de `import`/`export` ni nombres de nivel superior repetidos; textos en español.
- Si toca el guardado: probar partida nueva y una partida v2 guardada antes del cambio.
- Claude revisa, commitea, pushea a `master` y verifica `CACHE` con `curl`.
- Los diálogos salen de `textos.md`, tal cual. Mavis no inventa historia.
- Los mapas de pantallas nuevas (15 filas × 20, ver `tecnico.md`) los diseña Mavis y entrega una captura del plano de cada una.

## Qué reusar de la muestra

Los modelos ya existen; no se rehacen. La galería `?muestra` tiene que seguir andando.

| Cosa | Funciones (en `04b-models-regiones.js` salvo aviso) |
|---|---|
| Portales, fuente, tablón, mojones | `buildPortal(color)`, `buildFuenteCruce`, `buildTablon`, `buildMojon`, `REGION_COLORS` |
| Enemigos | `buildMono`, `buildSerpiente`, `buildEscarabajo`, `buildMomia`, `buildPinguino`, `buildLobo`, `buildGaviota`, `buildPulpo` |
| Jefes | `buildEscorpion`, `buildOso`, `buildCangrejo` |
| Personajes | `buildTula`, `buildKadir`, `buildIvo`, `buildMarina`, `buildPapaPip` |
| Suelo, decorado y luz por región | `REGION_PISO`, `REGION_LUZ`, `pintarSueloRegion`, `decorRegion`, `buildAguaCosta`, `buildHieloParche` |
| Casa, pistas, garrote, pienso | `buildCasaPip`, `buildPistasPapa`, `buildSilbato`, `buildGarrote`, `ponerGarrote`, `buildCuencoPienso`, `buildArbolPienso` |
| Portal del centro | `PORTAL_CENTRO`, `buildPlazaCentro` (en `19-muestra.js`) |
| Ropa (en `04-models.js` y `CAPE_COLORS`) | Tienda: `turbante`/`capa-arena`, `gorro-piel`/`capa-blanca`, `sombrero-capitan`/`capa-azul`. Pacífica: `corona-hojas`/`capa-hojas`, `tocado-plumas`/`capa-bordada` (es bordó), `capucha-astas`/`capa-celeste`, `diadema-coral`/`capa-agua` |
| Minimapa y menú | La maqueta de `19-muestra.js` (`drawMinimapa`, `#mm`, `#mmmenu`); se pasa al juego tal cual |

Lo que está en `19-muestra.js` y el juego vaya a usar se muda a un archivo del juego; la galería lo llama desde ahí.

## Controles

| Acción | Táctil | Teclado |
|---|---|---|
| Atacar / escudo / interactuar | como hoy | como hoy |
| Dash (desde que se vence al Rey) | cuarto botón junto a la espada | `I` |
| Cambiar espada ↔ garrote | botón chico arriba del grupo | `Q` |
| Mapa grande | tocar el minimapa | `M` |
| Silenciar | menú ••• | deja de usar `M`; queda solo el botón |

## Números iniciales (aprobados el 2026-12-10)

- **Dash:** 3 casillas en 0,2 s; recarga 0,8 s (plan).
- **Vida de enemigos** (golpes de espada sin afilar): serpiente y gaviota 1; mono, pingüino, lobo y pulpo 2; escarabajo y momia 3. Daño: medio corazón (1), como hoy.
- **Jefes nuevos:** 16 de vida; golpe fuerte 1 corazón (2), contacto medio.
- **Garrote:** necesita los mismos golpes que la espada sin afilar para dormir. El sueño dura 6 s. La araña y sus crías cuentan como un solo enemigo; los invocados por un jefe no cuentan.
- **Alimentar:** botón de interactuar junto al dormido; gasta 1 pienso. Se pueden llevar hasta 20, con contador en el HUD.
- **Pienso:** lo vende Mila (2 monedas). Cada árbol de pienso da 3; hay 2 por región.
- **Garrote:** lo regala Tomás.
- **Monedas por región (120):** 3 cofres de 20, unas 40 de arbustos y enemigos, 20 del tablón.
- **Tablón:** un encargo por región, "cortá 15 arbustos", premio 20 monedas.
- **Música:** se reusan las canciones actuales; no hay temas nuevos.

## Subetapas

En cada una, "afuera" son 9 pantallas y la mazmorra 12.

| # | Contenido | Listo cuando |
|---|---|---|
| 0a ✔ | Partir `06-world.js` (pantallas, construcción, aldea, templo). Sin cambios de comportamiento. | El juego se ve y se juega igual; capturas antes/después de aldea y templo. |
| 0b ✔ | Regiones: `SCREENS` por región, armar y soltar una sola, validación por región. | Se pasa entre centro-bosque y templo con fundido; tiempo de armado visible en la pausa. |
| 0c ✔ | Guardado v3 con migración, `.bak`, estado por región, banderas de jefes. | Una partida v2 real continúa donde estaba. |
| 1a ✔ | Centro 3×3 (`F6`–`F8`, aldea sin muro sur) y portal norte en `F1`. | Se camina por las 9 pantallas; el portal norte lleva al templo. |
| 1b ✔ | Minimapa, mapa grande, menú •••, pantallas visitadas guardadas. | Igual a la maqueta en 844×390; nada se pisa con los táctiles. |
| 2a ✔ | Vencer o calmar al Rey ya no termina el juego: gema en la fuente, vuelta al pueblo, dash. | Se sigue jugando después del Rey y el dash anda. |
| 2b ✔ | Tienda con candados y precios nuevos, Bruna, objetivo "Quedan N guardianes". | Los precios son los de la tabla del plan; lo comprado antes se conserva. |
| 3 ✔ | Casa de Pip, nota, escena que se puede saltear, textos nuevos, título "Pip y los 4 Guardianes". | Solo aparece en "Nueva partida"; al continuar no. |
| 4a ✔ | Garrote, cambio de arma, dormir, pienso, aureola. | Los tres estados se ven como en la muestra y sobreviven a recargar. |
| 4b ✔ | Charla con el jefe con **dos botones de opción** (hoy el diálogo no tiene), duelo, ofrenda, prenda pacífica de la selva. Quita el encargo de 30 monedas como vía pacífica. | Con las condiciones del plan aparece "Hablar"; sin ellas, no. |
| 5a/5b ✔ | Selva: afuera; mono, serpiente, Tula, pista, tablón. | La región se completa de punta a punta. |
| 6a–6d ✔ | Desierto: afuera; enemigos y placas con tiempo; pirámide; Escorpión y ámbar. | Se completa por las dos vías (pelea y pacífica). |
| 7a–7d ✔ | Nieve (hielo, pingüino, lobos, Oso). | Ídem. |
| 7e–7h ✔ | Costa (agua, gaviota, pulpo, Cangrejo). | Ídem. |
| 8 | Personajes que se mudan, final, escena pacífica extra, balance de monedas. | Partida completa de principio a fin; después del "Continuará" se sigue jugando. |

## Mientras el juego esté a medias

Cada etapa se publica y se juega, así que:

- **Norte, etapas 1 a 4:** la región es solo el templo; el portal llega a la puerta de `D1`. La cueva de `F3` desaparece. La selva de afuera llega en la 5.
- **Portales sin región:** desde que se abren (etapa 2) hasta que su región exista, no se cruzan y dicen "Todavía no se puede pasar".
- **Pistas y personajes:** se suman con cada región.

## Decisiones tomadas durante la corrida

Corrida frenada después de la 1b (2026-12-10, pedido del dueño). 2a, 2b, 3, 4a, 4b, 5a/5b, 6a–6d, 7a–7d y 7e–7h listas (`pip-v103`); sigue la 8.

- El portal norte está en `F1` (10,1), una casilla al sur del acantilado, para que el aro se lea entero.
- Este y oeste miran al camino (`Math.PI / 2`, decisión del dueño el 2026-12-14).
- Las monedas y corazones sueltos se conservan al cruzar de región.
- Desde la 0c `saveGame()` guarda también con el Rey vencido: en la 2a revisar el cierre del juego durante `winwait`.
- Probado en el teléfono y aprobado por el dueño el 2026-12-14: etapas 0a a 4b, casa de Pip explorable (`pip-v98`) y 5a/5b Selva (`pip-v99`).
- Etapa 6a–6d (`pip-v100`): las rejas temporizadas (`X` / `G`) en los accesos de ida y vuelta dentro de la pirámide ceden brevemente al acercarse desde la sala vecina de regreso para evitar encerrar a Pip tras juntar llave o corazón; `openPortal()` sincroniza todos los portales abiertos según `quest` y `bossDead`.
