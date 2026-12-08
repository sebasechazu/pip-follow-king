// Three.js 0.160.0 from the repo copy (pwa/three.module.min.js, copied to dist/ by the build), with jsDelivr and unpkg as fallback
// for the standalone pip-hollow-king.html opened with file://, where module imports of local files are blocked.
// A relative dynamic import inside an inline module script resolves against the page URL, so ./three.module.min.js is the one next to index.html.
let THREE = null;
for (const url of ['./three.module.min.js', 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js', 'https://unpkg.com/three@0.160.0/build/three.module.js']) {
  try { THREE = await import(url); break; } catch (e) { console.warn('Could not load ' + url); }
}
if (!THREE) {
  document.body.insertAdjacentHTML('beforeend', '<div id="err">No se pudo cargar Three.js ni del repositorio ni del CDN.<br>Revisa tu conexión a internet y recarga la página.</div>');
  throw new Error('three.js failed to load');
}
