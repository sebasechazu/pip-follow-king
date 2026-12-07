// Rebuilds pip-hollow-king.html: src/shell.html with the /*@@JS@@*/ marker replaced by src/js/*.js joined in name order.
// The parts share a single module scope, so they are not independent modules: edit them and run `node build.mjs`.
// Before writing it checks that no two parts declare the same top-level name, because the browser would throw at load.
import { readFileSync, writeFileSync, readdirSync, mkdirSync, copyFileSync } from 'node:fs';

const root = new URL('./', import.meta.url), dir = new URL('src/js/', root), MARK = '/*@@JS@@*/';
const files = readdirSync(dir).filter((f) => f.endsWith('.js')).sort();
const parts = files.map((f) => [f, readFileSync(new URL(f, dir), 'utf8')]);
const js = parts.map((p) => p[1]).join('');

const seen = new Map();   // V8 allows a redeclared function inside a function body, so functions are compared by name here
for (const [f, code] of parts) for (const m of code.matchAll(/^(?:async\s+)?function\s*\*?\s*([A-Za-z_$][\w$]*)/gm)) {
  if (seen.has(m[1])) throw new Error('duplicate function "' + m[1] + '" in ' + seen.get(m[1]) + ' and ' + f);
  seen.set(m[1], f);
}
try { new Function('"use strict";(async()=>{' + js + '})()'); } catch (e) {   // parse only: catches duplicate const/let/class and any syntax error
  throw new Error('src/js does not compile as one scope: ' + e.message + ' (grep the name in src/js)');
}

const shell = readFileSync(new URL('src/shell.html', root), 'utf8');
if (!shell.includes(MARK)) throw new Error('marker ' + MARK + ' missing in src/shell.html');
writeFileSync(new URL('pip-hollow-king.html', root), shell.replace(MARK, () => js));   // function form: the code contains $ patterns
// dist/ is the folder to deploy: the built page as index.html plus the PWA files.
const dist = new URL('dist/', root), pwa = new URL('pwa/', root);
mkdirSync(dist, { recursive: true });
copyFileSync(new URL('pip-hollow-king.html', root), new URL('index.html', dist));
for (const f of readdirSync(pwa)) copyFileSync(new URL(f, pwa), new URL(f, dist));
console.log('built pip-hollow-king.html from ' + files.length + ' parts, no duplicate top-level names, and dist/ for deploying');
