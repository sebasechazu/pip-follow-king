// Three.js from a CDN (jsDelivr, with unpkg as fallback). Everything else is generated in code.
let THREE = null;
for (const url of ['https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js', 'https://unpkg.com/three@0.160.0/build/three.module.js']) {
  try { THREE = await import(url); break; } catch (e) { console.warn('Could not load ' + url); }
}
if (!THREE) {
  document.body.insertAdjacentHTML('beforeend', '<div id="err">No se pudo cargar Three.js desde el CDN.<br>Revisa tu conexión a internet y recarga la página.</div>');
  throw new Error('three.js failed to load');
}

