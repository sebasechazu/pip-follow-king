# Pip y el Rey del Hollow — mejoras

Punto de partida para seguir trabajando. Actualizado el 2026-12-08 (`pip-v57`).

**Cómo usarlo:** elegir un ítem de "Pendiente", hacerle al dueño las preguntas anotadas antes de empezar, y al terminarlo pasarlo a "Hecho".

## Pendiente

Ninguno está empezado. El orden es la recomendación, no una decisión del dueño.

| # | Mejora | Tamaño | Preguntar antes | A tener en cuenta |
|---|---|---|---|---|
| 1 | Negocio al que se pueda entrar a comprar | Grande | Qué se vende y a qué precio; si Bruna pasa a atender ahí; interior aparte o puesto abierto | Un interior no tiene celda libre en el mapa (ver 2). Un ítem nuevo necesita código: hoy solo existen `coin`, `heart`, `acorn`, `key` |
| 2 | Mazmorra más grande | Grande | Cuántas salas, qué hay en ellas, dónde se entra | La grilla 3×4 está llena: ampliar `GW`/`GH`. Todo se construye al arrancar, así que puede hacer falta construir pantallas por demanda |

## A revisar jugando en el teléfono

- Rendimiento, sobre todo en la sala D6 (nunca se midió en un teléfono real).
- Carnero: aguanta 3 golpes y saca 1 de vida (el escarabajo que reemplazó: 2 y 2). ¿Se siente justo?
- Arquero: es el enemigo más chico. ¿Se distingue?
- Barón Cornamusgo: ahora es un toro con cuernos y hocico. ¿Se entiende hacia dónde mira? ¿Alcanza el aviso antes de embestir?
- Antorchas: el soporte de hierro se distingue poco contra la pared.

## Detalle técnico sin resolver

- `newGame()` no llama a `InstancedMesh.dispose()` del pasto ni de las flores al reiniciar. No se midió si acumula memoria.

## Decisiones del dueño (no volver a proponer)

- Sin ciclo de día y noche: siempre de día.
- La resolución solo baja, no vuelve a subir (subirla causaba tirones).
- Sin exportar ni importar la partida entre dispositivos.
- Los enemigos nuevos reemplazan a los viejos, no se suman, y son cosas reconocibles.
- Al volver o recargar: los arbustos y objetos sueltos reaparecen y el jefe vivo vuelve con la vida completa. Los enemigos muertos no vuelven.
- El segundo jefe es opcional.

## Límites del código

- Grilla de 3×4 llena (12 pantallas).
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

Cómo está armado el código: [tecnico.md](tecnico.md).
