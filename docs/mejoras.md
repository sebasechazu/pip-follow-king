# Pip y el Rey del Hollow — etapas, límites e ideas

Todo lo que figura acá está comprobado contra el código actual. Lo que ya se arregló no se lista.

## Etapas hechas

1. **Contenido barato.** `validateScreens()` corta el arranque ante un mapa mal escrito, un cartel sin texto, un NPC sin `NPCS`/`TALK`, dos pantallas en la misma celda o una abertura hacia una celda sin pantalla. El agujero en la pared de la sala del jefe está cerrado.
2. **Enemigos y jefes.** Tabla `ENEMY_TYPES` con seis enemigos (sapo, carnero, arquero, murciélago, escudero, araña) y tabla `BOSSES` con dos jefes (Rey Gloomcrown y Barón Cornamusgo); el nombre de la barra sale de datos.
3. **Historia y misiones.** Objetivo del HUD como lista `MISSIONS`, Tomás y Lía con diálogo encadenado, el encargo de Bruna y el final alternativo hablando con el Rey.
4. **Persistencia.** Guardado en `localStorage` con versión, guardado automático en cada hito, Continuar / Nueva partida en el título y reaparición en la aldea tras morir.
5. **Rendimiento.** Arranque más rápido (arena solo donde toca agua, partes del `Builder` horneadas una sola vez) y modelos de enemigos, Pip y NPCs con sus partes rígidas fusionadas. Falta medir en un teléfono real.

## Límites que siguen vigentes

- **La grilla de 3×4 está llena:** hay 12 pantallas en 12 celdas. Para agregar una hay que ampliar `GW`/`GH` (`01-constants.js`) y revisar que las aberturas nuevas caigan en pantallas vecinas.
- **Todo se construye al arrancar:** `newGame()` construye las 12 pantallas y el decorado de los bordes de una vez; el costo crece con el número de pantallas. Construir por demanda (la actual y sus vecinas, descartar las lejanas) queda pendiente: exige separar el estado por pantalla del grupo de Three.
- **Las antorchas no iluminan:** son un cono y un sprite aditivo, no luces. Una `PointLight` por antorcha sería otro presupuesto.
- **El posproceso no se puede apagar por pantalla:** cada frame pasa por un render target HalfFloat con MSAA 4× y un blur tilt-shift.
- **Un solo scope:** los archivos de `src/js/` se concatenan y el build es lo único que detecta nombres duplicados o errores de sintaxis.
- **Three.js viene del CDN** (jsDelivr con unpkg de respaldo): sin red en la primera carga no hay juego; después el service worker lo sirve de caché.
- **Ítems de cuatro tipos fijos** (`coin`, `heart`, `acorn`, `key`): un tipo nuevo se levanta y desaparece sin efecto.
- **La música sale del tema de la pantalla, no de la pantalla:** `THEMES[kind].song`, sin canción por pantalla.

## Bugs y comportamientos a corregir

1. **El jefe vuelve entero si salís de la sala.** Al dejar de ser vecina, la pantalla se despuebla y al volver se crea un jefe nuevo con la vida completa mientras su bandera de vencido siga falsa. Los enemigos comunes muertos, en cambio, quedan muertos.
2. **Los arbustos cortados y los objetos sueltos no se guardan.** Al recargar la página o usar Continuar vuelven, y con ellos las monedas que esconden los arbustos. Los enemigos muertos, los cofres abiertos y los ítems permanentes sí se guardan.
3. **`newGame()` no llama a `InstancedMesh.dispose()`** del pasto ni de las flores al reiniciar; libera geometrías y materiales, pero no medí si eso acumula memoria.

## Decisiones del dueño (no volver a proponer)

- **Sin ciclo de día y noche:** el juego queda siempre de día.
- **La resolución solo baja:** si el rendimiento cae, `pixelRatio` baja y no se recupera; la subida automática se probó y se quitó porque causaba tirones.
- **Sin exportar la partida:** el guardado es solo local.
- **Los enemigos nuevos reemplazan, no se suman:** ocupan los mismos caracteres, casillas y cantidades del mapa, así los ids de spawn y las partidas guardadas siguen valiendo.

## Ideas para más adelante

1. Más decoraciones en el pueblo.
2. Un negocio al que se pueda entrar a comprar.
3. Jefes más reales, como los enemigos.
4. Copiar Three.js al juego para poder jugar sin internet desde la primera carga.
5. Mazmorra más grande: la grilla de 3×4 está llena, hay que ampliarla.
