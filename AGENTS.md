# AGENTS.md — Pip y el Rey del Hollow

Contexto para las IAs que trabajen en este repo (Claude, Mavis/MiniMax). Corto a propósito: el detalle va en `docs/`.

## Cómo se trabaja

Mismo flujo que en todos los repos del dueño (`~/.claude/CLAUDE.md` y `~/.minimax/AGENTS.md`): **Claude planifica, decide con Sebastián y revisa; Mavis ejecuta.** Claude le delega cada tarea con `powershell -File $HOME\bin\mcode-tarea.ps1 -PromptFile <archivo.md>` desde la raíz del repo, un ítem por vez, y revisa el resultado y `git status` antes de cerrarlo. Mavis no commitea ni pushea. Las decisiones del juego las toma Sebastián: se le preguntan, no se asumen. Lo propio de este repo:

- **Claude:** mantiene este archivo.
- **Mavis:** implementa, corre el build, prueba en el navegador y mantiene `docs/tecnico.md`.

Responder siempre en español (es-AR).

## Qué es

Juego de aventura en el navegador (Three.js incluido en el repo, todo lo demás generado por código), instalable como PWA, en pantalla horizontal. Textos del juego en español.

## Comandos

- Build: `node build.mjs` (genera `pip-hollow-king.html` y `dist/`).
- Íconos: `node make-icons.mjs` (genera los PNG de `pwa/`).

No hay dependencias, `package.json` ni tests automáticos.

## Reglas

- **Se edita `src/` y `pwa/`**, nunca `pip-hollow-king.html` ni `dist/`: los pisa el build. Después de editar, correr el build.
- Los archivos de `src/js/` **no son módulos**: se concatenan en orden de nombre y comparten un solo scope. No usar `import`/`export` ni repetir nombres de nivel superior.
- Si cambia el juego, subir la versión de `CACHE` en `pwa/sw.js`.

## Detalle

- `docs/tecnico.md`: estructura del código y cómo probar.
- `docs/mejoras.md`: pendientes, decisiones del dueño y qué está hecho. Leerlo antes de arrancar una mejora y actualizarlo al terminarla.
