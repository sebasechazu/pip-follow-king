# Pip y el Rey del Hollow

Juego de aventura en el navegador: Three.js incluido en el repo y todo lo demás generado por código. Instalable como PWA, en pantalla horizontal y con los textos del juego en español.

## Qué hay

| Archivo | Qué hace |
|---|---|
| `src/shell.html` | Plantilla del HTML, con el marcador `/*@@JS@@*/` donde entra el juego |
| `src/js/*.js` | El juego en 19 módulos numerados: mundo, jugador, enemigos, jefe, puzzles, HUD y loop |
| `build.mjs` | Build: concatena `src/js/*.js`, valida y escribe `pip-hollow-king.html` y `dist/` |
| `make-icons.mjs` | Genera los PNG de `pwa/` |
| `pwa/` | Manifest, service worker e íconos |
| `docs/tecnico.md` | Detalle técnico archivo por archivo |
| `docs/mejoras.md` | Mejoras pendientes |

## Cómo se juega

Abrí `pip-hollow-king.html` en el navegador, o `dist/index.html` que es el build listo para desplegar. En el celular, "Agregar a la pantalla de inicio" lo instala como PWA.

## Build

```bash
node build.mjs      # genera pip-hollow-king.html y dist/
node make-icons.mjs # regenera los íconos de pwa/
```

No hay dependencias, ni `package.json`, ni tests automáticos: alcanza con Node.

## Reglas

- Se edita `src/` y `pwa/`; **nunca** `pip-hollow-king.html` ni `dist/`, porque los pisa el build.
- Los archivos de `src/js/` no son módulos: comparten scope, sin `import`/`export`. El build valida que no haya nombres de nivel superior repetidos y falla si los hay.
