# Pip y el Rey del Hollow — mejoras

Punto de partida para seguir trabajando. Actualizado el 2026-12-09 (`pip-v72`).

**Cómo usarlo:** elegir un ítem de "Pendiente", hacerle al dueño las preguntas anotadas antes de empezar, y al terminarlo pasarlo a "Hecho".

## Pendiente

Ninguno está empezado. El orden es la recomendación, no una decisión del dueño.

El cambio grande en curso (centro 3×3, portales y cuatro regiones) está en [plan-regiones.md](plan-regiones.md).

| # | Mejora | Tamaño | Preguntar antes | A tener en cuenta |
|---|---|---|---|---|

## Prueba en el teléfono: completa

El 2026-12-08 el dueño dio por completa la prueba en su celular: funciona muy bien, incluido el rendimiento.
El 2026-12-14 el dueño confirmó como correctas las pruebas en el teléfono hasta `pip-v99` (etapas 0a–4b, casa de Pip explorable y 5a/5b Selva).

## Detalle técnico sin resolver

- `newGame()` no llama a `InstancedMesh.dispose()` del pasto ni de las flores al reiniciar. No se midió si acumula memoria.

## Decisiones del dueño (no volver a proponer)

- Sin ciclo de día y noche: siempre de día.
- La resolución solo baja, no vuelve a subir (subirla causaba tirones).
- Sin exportar ni importar la partida entre dispositivos.
- Los enemigos nuevos reemplazan a los viejos, no se suman, y son cosas reconocibles.
- Al volver o recargar: los arbustos y objetos sueltos reaparecen y el jefe vivo vuelve con la vida completa. Los enemigos muertos no vuelven.
- El segundo jefe es opcional.
- La mazmorra crece hacia arriba (filas `sz` menores) y en el futuro se ramificará: el Rey queda en el punto más lejano y el jefe secundario, en un desvío.

## Límites del código

- Grilla de 3×6 (18 pantallas, todas con contenido): la mazmorra ocupa las filas 0–3 y el bosque y la aldea las 4–5.
- `newGame()` construye todas las pantallas al arrancar; el costo crece con cada una.
- Las antorchas no iluminan (cono y sprite, sin luces reales).
- La música sale del tema (`THEMES[kind].song`), no de cada pantalla.
- `src/js/` comparte un solo scope; solo el build detecta nombres duplicados.

## Hecho

1. **Contenido:** validación de mapas al arrancar y pantallas nuevas.
2. **Enemigos y jefes:** sapo, carnero, arquero, murciélago, escudero y araña; sala D6 con el Barón Cornamusgo; nombre del jefe desde datos.
3. **Historia:** misiones como lista, Tomás y Lía, encargo de Bruna, final pacífico.
4. **Guardado:** automático, con Continuar / Nueva partida.
5. **Rendimiento:** arranque más rápido y modelos fusionados.
6. **Jefes más reales:** el Rey Gloomcrown es un sapo gigante con corona y capa; el Barón Cornamusgo, un toro con cuernos y hocico.
7. **Decoraciones del pueblo:** bancos y faroles alrededor de la plaza, macetas junto a las puertas, canteros contra las fachadas, un puesto de mercado con toldo (solo decorativo) y animales que se mueven (tres gallinas y un gato). Nada de esto cambia casillas del mapa: las piezas van como sólidos en `scr.props`.
8. **Sin internet:** Three.js 0.160.0 en el repo (`pwa/three.module.min.js`), precargado por el service worker; el HTML suelto sigue usando el CDN.
9. **Mazmorra más grande:** grilla de 3×6 con doce salas de templo. Camino principal F3 → D1 → D2 → D3 → D7 → D8 → D4 → D11 → D5 (el Rey, el punto más lejano); desvío del jefe secundario D8 → D6 (Barón) y desvío del premio D4 → D9 → D10 → D12 (cofre de corazón). Cada sala mezcla puzzle y combate: bloques a placas (D2, D7, D9, D10), reja que se abre al limpiar la sala (D8) o las dos cosas (D11).
10. **Tienda de Mila:** ropa estética para Pip (túnica, bufanda, sombrero y capa), con vista previa, compra y guardado; usa el puesto con toldo que ya está.
11. **Historia y galería (`?muestra`):** la casa de Pip, el papá, sus pistas (con el silbato), el garrote, el pienso, la ruta pacífica y el portal del centro, más los enemigos, jefes y ropa de las cuatro regiones y la ropa exclusiva de la ruta pacífica (una prenda por región). Las piezas de la galería usan modelos propios (`04b-models-regiones.js`), así que el juego no cambia. Capturas en `docs/muestra/`.

Cómo está armado el código: [tecnico.md](tecnico.md).
