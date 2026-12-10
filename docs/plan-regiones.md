# Plan: Pip y los 4 Guardianes

Cerrado con el dueño el 2026-12-09. Todavía no hay nada implementado salvo la muestra. La grilla de 3×6 que describe [tecnico.md](tecnico.md) es la del juego actual.

Los textos del 2026-12-09 están aprobados; los de la historia nueva (2026-12-10), todavía no.

El detalle para delegar cada etapa (qué reusar, números, controles y criterios) está en [etapas.md](etapas.md).

Público: de 5 a 12 años. Todos los textos están en [textos.md](textos.md).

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

- Al principio solo se puede abrir el portal norte: se abre al hablar con Marla (reemplaza al sello).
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
- **Ropa por jefe:** se compra en la tienda una vez que se destraba. Antes de eso se ve con candado y dice a quién hay que vencer. Lo comprado antes del cambio se conserva (la corona y la capa roja pasan a destrabarse con el Rey).

  | Cuándo | Ropa |
  |---|---|
  | Desde el inicio | Colores, gorra y capucha |
  | Rey | Corona y capa roja |
  | Desierto | Turbante y capa arena |
  | Nieve | Gorro de piel y capa blanca |
  | Costa | Sombrero de capitán y capa azul |

- **Segunda mejora de Bruna:** filo de nivel 3, con un fragmento de ámbar de la pirámide más 60 monedas.

### Economía (aprobada el 2026-12-10; se ajusta probando la primera región)

| Gasto | Monedas |
|---|---|
| Colores | 5 cada uno |
| Gorra y capucha | 10 cada una |
| Sombrero de cada jefe | 20 |
| Capa de cada jefe | 30 |
| Afilado nivel 2 / nivel 3 (más el ámbar) | 25 / 60 |
| Encargo del corazón | 30 |
| Pienso | 2 |
| Ofrenda para perdonar | 40 |

Ingresos: unas 120 monedas por región (cofres, arbustos, enemigos y tablón) y unas 80 en el centro. Los árboles dan parte del pienso gratis. Se cuentan al cerrar cada región.

## Minimapa

- Va chico y semitransparente en la esquina de arriba a la derecha, sin tapar la vista hacia la derecha. Muestra la región actual con el terreno simplificado (pocos colores planos, como el plano del centro de la muestra) y Pip como un punto.
- Los botones de pausa, pantalla completa y música (hoy sueltos arriba a la derecha) pasan a un solo botón de menú desplegable, a la izquierda del minimapa (pedido del dueño, 2026-12-10).
- Solo se ven las pantallas visitadas; el resto queda oscuro. Los portales y la sala del jefe aparecen recién cuando se los ve.
- Tocándolo, o con la tecla `M`, se abre el mapa grande: las 5 regiones, los portales abiertos y las gemas. Reusa el plano del mundo de la muestra. Silenciar queda en el botón ♫, dentro del menú desplegable.
- El guardado suma la lista de pantallas visitadas, dentro de la migración v3.

## Historia (aprobada el 2026-12-09)

Título: **Pip y los 4 Guardianes**. Va en la pantalla de título, en el `<title>` y en el manifest. El repo, la URL y la clave del guardado no cambian.

**Cambio del 2026-12-10 (pedido del dueño).** El papá de Pip es adoptivo: lo encontró de bebé junto a la fuente y lo crió. El origen de Pip sigue siendo un misterio.

**Introducción.** Solo aparece en "Nueva partida". Es una escena guiada, que se puede saltear:

- Pip se despierta en su casa y el papá no está.
- Sobre la mesa le dejó la espada, el escudo y una nota: "Cuidá del pueblo. No me busques hasta que la fuente esté entera."
- Pip sale al pueblo y empieza el juego. La Anciana Marla le cuenta que los cuatro portales se apagaron y que los guardianes despertaron de mal humor, y lo manda primero al norte.

**Pistas del papá.** El personaje de cada región lo vio pasar y le entrega algo suyo (un pañuelo, una brújula, una página de la nota y su silbato: una por región).

Hace falta el interior de la casa de Pip (una habitación) y una cámara guiada. Los textos nuevos todavía no están aprobados.

**Personajes de cada portal.** Esperan del otro lado del portal y, después del jefe, se mudan a la aldea.

| Región | Personaje | Qué cuenta al llegar |
|---|---|---|
| Selva | Tula, exploradora | El cerro ronca de noche. El Rey se despertó y su templo está otra vez lleno de criaturas. |
| Desierto | Kadir, mercader nómade | El escorpión no deja cruzar las dunas. Las caravanas no llegan desde hace semanas. |
| Nieve | Ivo, pastor | El oso bajó de la montaña. Con cada rugido se caen las estalactitas del castillo. |
| Costa | Marina, pescadora | La marea no baja nunca. El cangrejo de la fortaleza tiene el mar agarrado de las pinzas. |

**Final.** Con las 4 gemas se abre un portal desde la misma fuente, en el medio del pueblo. Pip pasa y descubre que vino de ahí y que su papá cruzó para averiguar por qué. "Continuará". El texto exacto se escribe en la última etapa.

Marla y los demás NPC actuales se reescriben para hablar de portales y guardianes, en lugar de la cueva del cerro.

## Ruta pacífica (aprobada por el dueño el 2026-12-10)

Vale en las 4 regiones y reemplaza a la actual del Rey (encargo de 30 monedas y hablarle).

- **Garrote:** lo regala un aldeano al principio. Se cambia entre espada y garrote con un botón chico.
- **Dormir:** el garrote duerme al enemigo en vez de matarlo. Si no le dan pienso, a los pocos segundos se despierta enojado.
- **Pienso:** de un solo tipo, barato (unas 2 monedas en el pueblo) y también sale de los árboles.
- **Pacificado:** al comer queda con aureola verde y no ataca más. Cuenta como superado (no traba puertas ni misiones) y suelta las mismas monedas.
- **Jefe:** no se lo puede dormir. Si Pip no mató a nadie en la región y pacificó al menos la mitad de sus enemigos, el jefe ofrece hablar: pedirle la gema o invitarlo a pelear con la espada. Ese duelo no rompe la ruta pacífica, y el Rey da el dash igual.
- **Ofrenda:** si mató por error, puede dejar una ofrenda paga en la fuente, una vez por región, que perdona lo que mató ahí.
- **Ofrenda, efecto:** los enemigos que mató en esa región vuelven, para poder pacificarlos (sirve también para las partidas viejas, que ya tienen muertos).
- **Premio (decidido):** cada región cerrada por la vía pacífica destraba una prenda exclusiva, que no se consigue de otra forma.
- **Final pacífico (decidido):** con los 4 guardianes pacificados hay una escena extra: aparecen en la fuente y dan una pista más del papá antes del "Continuará".
- **Pienso sin trabas:** los árboles de pienso vuelven a dar al salir y entrar a la región.
- **Barón:** no se lo puede dormir y vencerlo no cuenta como muerte.
- **Garrote contra jefes:** pega como la espada sin afilar.
- El guardado suma, por región: **cuáles** enemigos están pacificados (como ya se hace con los muertos), cuáles muertos y si usó la ofrenda.

## Técnica y fallas resueltas

- **Regiones separadas:** `S.solid`, `landField()` y `shoreField()` se calculan para una región sola, sin un mapa único. Con un mapa de 93 pantallas, solo `shoreField()` ocuparía unos 30 MB. Las regiones con mazmorra tienen dos zonas, afuera y adentro, como hoy la cueva.
- **Guardado:**
  - Se pasa de `SAVE_V` 2 a 3, con migración. El sello roto pasa a ser el portal norte abierto, y se mantienen los mismos `id`.
  - El estado de cada región se guarda aparte: el guardado parte del anterior y solo pisa la región actual.
  - Se guardan las banderas de todos los jefes; hoy `bossDead` no se guarda.
  - Antes de migrar se copia la partida a `pip-hollow-king.save.bak`.
- **Final:** solo con las 4 gemas se termina el juego. La partida **no** se borra: después del "Continuará" se puede seguir explorando. Calmar al Rey por la vía pacífica cuenta como vencerlo.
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
| M5 | La casa de Pip con la nota, el papá y sus pistas, el garrote y el cambio de arma, el pienso y los tres estados de la ruta pacífica, y el portal del centro. |
| M6 | El silbato del papá, como cuarta pista, y la ropa exclusiva de la ruta pacífica: una prenda por región (sombrero y capa). |

## Etapas del juego, después de la muestra

0. **Base sin cambios visibles:** regiones separadas, guardado v3 con migración y `.bak`, validación por región, tiempo en la pausa y partir `06-world.js`.
1. **Centro de 3×3, portales y minimapa.** El portal norte reemplaza a la cueva y, hasta la etapa de la selva, lleva directo al templo.
2. **Campaña:** el Rey da el dash, la ropa y la gema, y abre los portales. Misiones por región, y la tienda con candados y precios nuevos.
3. **Historia y título:** la casa de Pip, la nota, el papá y sus pistas (con los textos aprobados).
4. **Garrote y ruta pacífica:** dormir, pienso, aureola, ofrenda y la charla con el jefe.
5. **Selva.**
6. **Desierto completo,** con la segunda mejora de Bruna. Se prueba en el teléfono y se cierra la receta.
7. **Nieve y costa,** de a una.
8. **Pueblo vivo** (personajes y tablón) **y final.** Revelación y balance de monedas.

Al terminar cada etapa se prueba en el teléfono antes de seguir.
