# Plan: Pip y los 4 Guardianes

Cerrado con el dueño el 2026-12-09. Todavía no hay nada implementado salvo la muestra. La grilla de 3×6 que describe [tecnico.md](tecnico.md) es la del juego actual.

Los textos de la historia están aprobados. Solo falta lo que diga la muestra.

## Mundo

El mundo son 5 regiones separadas. Los portales llevan de una a otra con el fundido a negro que ya existe, y solo se construye la región en la que está Pip.

| Región | Afuera (3×3) | Mazmorra (12) | Jefe | Enemigos | Puzzle |
|---|---|---|---|---|---|
| Centro | Aldea en el medio, bosque alrededor | — | — | Los actuales | — |
| Norte | Selva | Templo (el actual, sin cambios) | Rey Gloomcrown (+ Barón, opcional) | Mono que tira cocos en arco, serpiente escondida en el pasto que muerde al pasar | Bloques y placas (el actual) |
| Este | Desierto | Pirámide (4×3) | Escorpión | Escarabajo que rueda en línea (se le pega de costado), momia lenta que se rearma si no la rematás | Placas con tiempo: abren la reja unos segundos y se llega con el dash |
| Oeste | Montaña nevada | Castillo de hielo (4×3) | Oso | Pingüino que se desliza sobre el hielo, lobos que atacan de a dos | Piso de hielo: Pip y los bloques se deslizan hasta chocar |
| Sur | Costa | Fortaleza hundida (3×4) | Cangrejo | Gaviota que cae en picada, pulpo que tira tinta y frena a Pip | Palancas que suben o bajan el agua y abren o tapan pasillos |

Total: 9 pantallas del centro + 4 × (9 + 12) = 93. Los enemigos nuevos reemplazan a los viejos en su región. Las mazmorras nuevas llevan un desvío con un cofre de premio, pero no un segundo jefe.

### Jefes nuevos

Cada jefe usa el dash de una forma distinta.

- **Escorpión:** se entierra y sale debajo de Pip, avisando con un anillo en el piso. Cuando clava la cola en el piso queda trabado, y ahí se le puede pegar. Al 50 % de vida arma una tormenta de arena.
- **Oso:** cada pisotón hace caer estalactitas, y se ve su sombra antes de que caigan. Si Pip lo atrae debajo de una, queda aturdido y se le puede pegar.
- **Cangrejo:** las pinzas lo cubren de frente, así que solo se le pega por la espalda, rodeándolo con el dash. Con marea alta se esconde.

### Orden y progreso

- Al principio solo está abierto el portal norte.
- Vencer o calmar al Rey da el dash y abre los otros tres portales, que se pueden hacer en cualquier orden.
- Cada jefe enciende su gema en la fuente y destraba ropa nueva en la tienda.
- Con las 4 gemas llega el final.

## Centro y pueblo

- **Pantallas nuevas:** se agregan 3 abajo de las actuales (`F6`, `F7`, `F8`).
- **Portales:** cada uno está en el borde exterior del centro, en el medio:
  - norte en `F1`, en el acantilado, donde antes iba la cueva;
  - oeste en `F4`;
  - este en `F5`;
  - sur en `F7`.
- **Aspecto del portal:** un arco de piedra con la gema del color de su región. Cerrado se ve gris y apagado; abierto, con un remolino de luz.
- **Colores de cada región:** verde para la selva, ámbar para el desierto, celeste para la nieve y azul para la costa.
- **La aldea (`V`):**
  - Desaparece el muro del sur: la fila de abajo pasa a ser pasto con el camino en las columnas 9 a 11, igual que los otros tres lados, así la aldea queda rodeada de bosque.
  - Las casas, los NPC y la `P` no se mueven.
- **Fuente del Cruce:** la fuente pasa a tener 4 gemas que se encienden con cada jefe.
- **Tablón de encargos:** va junto a la fuente, con un pedido por región a cambio de monedas o un corazón. Avisa cuando hay ropa nueva en la tienda.
- **Mojones:** uno en cada salida, del color de su región.
- **El pueblo crece:** después de cada región llega su personaje y se instala en un lote libre de pasto, con su puesto. Los lotes no pisan casillas de casas.

## Pip

- **Dash:** se gana con el Rey.
  - Recarga de 0,8 s y sin daño mientras dura.
  - No atraviesa sólidos ni empuja bloques.
  - En el táctil es un cuarto botón al lado de la espada; en el teclado, la tecla `I`.
  - No hay salto.
- **Ropa por jefe:** se compra en la tienda una vez que se destraba. Lo comprado antes del cambio se conserva.

  | Cuándo | Ropa |
  |---|---|
  | Desde el inicio | Colores, gorra y capucha |
  | Rey | Corona y capa roja |
  | Desierto | Turbante y capa arena |
  | Nieve | Gorro de piel y capa blanca |
  | Costa | Sombrero de capitán y capa azul |

- **Segunda mejora de Bruna:** filo de nivel 3, con un fragmento de ámbar de la pirámide más 40 monedas.
- **Monedas:** cada región da al menos 60. Se cuentan al cerrar cada una.

## Minimapa

- Va chico y semitransparente en la esquina de arriba a la derecha, sin tapar la vista hacia la derecha. Muestra la región actual con el terreno simplificado (pocos colores planos, como el plano del centro de la muestra) y Pip como un punto.
- Los botones de pausa, pantalla completa y música (hoy sueltos arriba a la derecha) pasan a un solo botón de menú desplegable, a la izquierda del minimapa (pedido del dueño, 2026-12-10).
- Solo se ven las pantallas visitadas; el resto queda oscuro. Los portales y la sala del jefe aparecen recién cuando se los ve.
- Tocándolo, o con la tecla `M`, se abre el mapa grande: las 5 regiones, los portales abiertos y las gemas. Reusa el plano del mundo de la muestra. Silenciar queda solo en el botón ♫ del HUD.
- El guardado suma la lista de pantallas visitadas, dentro de la migración v3.

## Historia (aprobada el 2026-12-09)

Título: **Pip y los 4 Guardianes**. Va en la pantalla de título, en el `<title>` y en el manifest. El repo, la URL y la clave del guardado no cambian.

**Introducción.** Solo aparece en "Nueva partida". Son 5 cuadros con la cámara recorriendo la aldea, y se pueden saltear.

1. Hace mucho, cuatro guardianes cuidaban las tierras que rodean el Bosque de Elderwood.
2. La Fuente del Cruce, en el corazón de la aldea, las unía a todas a través de cuatro portales.
3. Una mañana de niebla, la Anciana Marla encontró junto a la fuente a un bebé dormido: Pip.
4. Años después, una penumbra empezó a despertar a los guardianes, uno por uno, de muy mal humor. Los portales se apagaron.
5. Hoy, la fuente tiembla. Marla te está esperando.

**Personajes de cada portal.** Esperan del otro lado del portal y, después del jefe, se mudan a la aldea.

| Región | Personaje | Qué cuenta al llegar |
|---|---|---|
| Selva | Tula, exploradora | El cerro ronca de noche. El Rey se despertó y su templo está otra vez lleno de criaturas. |
| Desierto | Kadir, mercader nómade | El escorpión no deja cruzar las dunas. Las caravanas no llegan desde hace semanas. |
| Nieve | Ivo, pastor | El oso bajó de la montaña. Con cada rugido se caen las estalactitas del castillo. |
| Costa | Marina, pescadora | La marea no baja nunca. El cangrejo de la fortaleza tiene el mar agarrado de las pinzas. |

**Final.** Con las 4 gemas, la fuente se abre y Pip ve de dónde vino: era un portal. Es el origen de la penumbra, que se queda para una continuación. El texto exacto se escribe en la última etapa.

Marla y los demás NPC actuales se reescriben para hablar de portales y guardianes, en lugar de la cueva del cerro.

## Técnica y fallas resueltas

- **Regiones separadas:** `S.solid`, `landField()` y `shoreField()` se calculan para una región sola, sin un mapa único. Con un mapa de 93 pantallas, solo `shoreField()` ocuparía unos 30 MB. Las regiones con mazmorra tienen dos zonas, afuera y adentro, como hoy la cueva.
- **Guardado:**
  - Se pasa de `SAVE_V` 2 a 3, con migración. El sello roto pasa a ser el portal norte abierto, y se mantienen los mismos `id`.
  - El estado de cada región se guarda aparte: el guardado parte del anterior y solo pisa la región actual.
  - Se guardan las banderas de todos los jefes; hoy `bossDead` no se guarda.
  - Antes de migrar se copia la partida a `pip-hollow-king.save.bak`.
- **Final:** solo con las 4 gemas se termina el juego y se borra la partida. Calmar al Rey por la vía pacífica cuenta como vencerlo.
- **Validación:** `validateScreens()` valida por región. La `P` va solo en el centro, y el sello pasa a ser el portal norte.
- **Misiones:** hay una lista por región. En el centro, el objetivo del HUD dice "Quedan N guardianes".
- **Pantallas visitadas:** se guardan para el minimapa.
- **Medición:** la pausa muestra el tiempo de armado de la región (`__game.newGameMs()`), para leerlo en el teléfono.
- **Despliegue:** todo va directo a `master`, como decidió el dueño. Antes de subir algo que toque el guardado, Mavis prueba localmente con una partida v2 real y con una nueva.
- **Volumen:** el desierto define la receta (enemigos, puzzle y piezas de decorado) y las otras regiones la reusan. Cada tarea de Mavis tiene que caber en unos 40 pasos.

## Muestra (`?muestra`)

Con `?muestra` en la URL, el juego abre una galería en lugar del título. Sin ese parámetro, el juego no cambia. Los modelos de la galería quedan hechos para el juego real, en `src/js/04b-models-regiones.js`; la galería en sí va en `src/js/19-muestra.js`.

| Tarea | Contenido |
|---|---|
| M1 | Galería: cada pieza girando con su nombre, con botones Anterior y Siguiente y zoom. Plano 2D del mundo (5 regiones y portales) y plano 2D del centro con el pueblo nuevo. Portal cerrado y abierto, fuente con gemas, tablón y mojones. |
| M2 | Los 8 enemigos nuevos, con su animación de reposo y la de ataque. El minimapa de ejemplo, con algunas pantallas visitadas y otras oscuras. |
| M3 | Los 3 jefes nuevos, los 4 personajes y Pip con la ropa nueva. |
| M4 | Un diorama de 6×6 casillas por región (selva, desierto, nieve y costa): piso, decorado y luz de su tema. |

## Etapas del juego, después de la muestra

0. **Base sin cambios visibles:** regiones separadas, guardado v3 con migración y `.bak`, validación por región, tiempo en la pausa y partir `06-world.js`.
1. **Centro de 3×3, portales y minimapa.** El portal norte reemplaza a la cueva y, por ahora, lleva al bosque actual con el templo.
2. **Campaña:** el Rey da el dash, la ropa y la gema, y abre los portales. Misiones por región.
3. **Historia y título,** con los textos aprobados.
4. **Selva.**
5. **Desierto completo,** con la segunda mejora de Bruna. Se prueba en el teléfono y se cierra la receta.
6. **Nieve y costa,** de a una.
7. **Pueblo vivo** (personajes y tablón) **y final.** Revelación y balance de monedas.
