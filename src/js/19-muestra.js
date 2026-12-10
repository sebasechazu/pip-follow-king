// ============================================================
//  MUESTRA: galería de piezas. Se abre con ?muestra en la URL; sin el parámetro el juego no cambia.
//  Para agregar una pieza: una entrada en MUESTRA con nombre, texto y build() que devuelve un Object3D
//  (opcionalmente con userData.update(t) para animarla) o una función (g, W, H) que dibuja un plano 2D.
// ============================================================
const MUESTRA = [
  { nombre: 'Portal cerrado', texto: 'Arco de piedra con la gema gris y apagada.', build: () => buildPortal(null) },
  { nombre: 'Portal abierto · selva', texto: 'Gema verde encendida y remolino de luz.', build: () => buildPortal(REGION_COLORS.selva) },
  { nombre: 'Portal abierto · desierto', texto: 'Gema ámbar encendida y remolino de luz.', build: () => buildPortal(REGION_COLORS.desierto) },
  { nombre: 'Portal abierto · nieve', texto: 'Gema celeste encendida y remolino de luz.', build: () => buildPortal(REGION_COLORS.nieve) },
  { nombre: 'Portal abierto · costa', texto: 'Gema azul encendida y remolino de luz.', build: () => buildPortal(REGION_COLORS.costa) },
  { nombre: 'Fuente del Cruce', texto: 'La fuente de la aldea con 4 gemas: 2 encendidas y 2 apagadas.', build: () => buildFuenteCruce() },
  { nombre: 'Tablón de encargos', texto: 'Un pedido por región, a cambio de monedas o un corazón.', build: buildTablon },
  { nombre: 'Mojón · selva', texto: 'Mojón de camino del color de su región.', build: () => buildMojon(REGION_COLORS.selva) },
  { nombre: 'Mojón · desierto', texto: 'Mojón de camino del color de su región.', build: () => buildMojon(REGION_COLORS.desierto) },
  { nombre: 'Mojón · nieve', texto: 'Mojón de camino del color de su región.', build: () => buildMojon(REGION_COLORS.nieve) },
  { nombre: 'Mojón · costa', texto: 'Mojón de camino del color de su región.', build: () => buildMojon(REGION_COLORS.costa) },
  { nombre: 'Plano del mundo', texto: 'Las 5 regiones: el centro de 3×3 y, en cada lado, la región y su mazmorra.', build: () => drawPlanoMundo },
  { nombre: 'Plano del centro', texto: 'Las 9 pantallas, los 4 portales y la aldea V casilla por casilla.', build: () => drawPlanoCentro },
];

let muestraScene = null, muestraCam = null, muestraPieza = null, muestraPlano = null, muestraIdx = 0, muestraZoom = 1, muestraT = 0, muestraFit = 6, muestraTy = 1.2;

function startMuestra() {
  document.body.classList.add('muestra');
  S.mode = 'muestra';
  const ui = document.createElement('div'); ui.id = 'muestra';
  ui.innerHTML = '<style>' +
    '#muestra{position:fixed;inset:0;z-index:30;pointer-events:none}' +
    'body.muestra #title,body.muestra #touch,body.muestra #mute,body.muestra #full{display:none!important}' +
    '#muestra2d{position:absolute;inset:0;width:100%;height:100%;background:#141826}' +
    '#muestrainfo{position:absolute;left:0;right:0;top:0;padding:8px 12px 14px;background:linear-gradient(#0d101cee,#0d101c00);color:#fff;text-align:center}' +
    '#muestrafila{display:flex;justify-content:center;align-items:baseline;gap:10px}' +
    '#muestranom{font-size:20px;font-weight:900;color:#ffd23c;line-height:1.15}' +
    '#muestranum{font-size:14px;font-weight:800;opacity:.85;font-style:normal;white-space:nowrap}' +
    '#muestratxt{display:block;font-size:15px;font-weight:700;margin-top:2px;line-height:1.25}' +
    '#muestrabot{position:absolute;left:0;right:0;bottom:0;display:flex;gap:10px;justify-content:center;align-items:center;padding:10px 12px calc(10px + env(safe-area-inset-bottom));pointer-events:auto}' +
    '#muestrabot button{min-width:52px;min-height:52px;font:inherit;font-weight:900;font-size:16px;color:#2b2f45;background:#ffd23c;border:0;border-radius:99px;padding:0 20px;box-shadow:0 4px 0 #c2410c;touch-action:manipulation}' +
    '#muestrabot button:active{transform:translateY(2px);box-shadow:0 2px 0 #c2410c}' +
    '</style>' +
    '<canvas id="muestra2d" class="hidden"></canvas>' +
    '<div id="muestrainfo"><div id="muestrafila"><b id="muestranom"></b><i id="muestranum"></i></div><span id="muestratxt"></span></div>' +
    '<div id="muestrabot"><button id="muestraant">Anterior</button><button id="muestramenos" aria-label="Alejar">&#8722;</button><button id="muestramas" aria-label="Acercar">+</button><button id="muestrasig">Siguiente</button></div>';
  document.body.appendChild(ui);

  muestraScene = new THREE.Scene(); muestraScene.background = new THREE.Color(0x1c2032);   // sin el entorno del juego: luz más baja, ninguna pieza se lava
  muestraCam = new THREE.PerspectiveCamera(30, 1, 0.1, 100);
  const hemi2 = new THREE.HemisphereLight(0xffffff, 0x9a9a9a, 0.8), sun2 = new THREE.DirectionalLight(0xffffff, 1.15);
  sun2.position.set(-4, 9, 6); sun2.castShadow = true; sun2.shadow.mapSize.set(1024, 1024);
  Object.assign(sun2.shadow.camera, { left: -6, right: 6, top: 6, bottom: -6, near: 1, far: 30 }); sun2.shadow.bias = -0.0004; sun2.shadow.normalBias = 0.03;
  const piso = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), new THREE.MeshStandardMaterial({ color: 0x55575c, roughness: 0.9 })); piso.rotation.x = -Math.PI / 2; piso.receiveShadow = true;
  const pedestal = new THREE.Mesh(new THREE.CylinderGeometry(1.9, 2.1, 0.2, 40), new THREE.MeshStandardMaterial({ color: 0x8f8f8f, roughness: 0.85 })); pedestal.position.y = 0.1; pedestal.castShadow = pedestal.receiveShadow = true;
  muestraScene.add(hemi2, sun2, sun2.target, piso, pedestal);

  $('muestraant').addEventListener('click', () => muestraShow(muestraIdx - 1));
  $('muestrasig').addEventListener('click', () => muestraShow(muestraIdx + 1));
  $('muestramas').addEventListener('click', () => muestraZoomSet(muestraZoom * 1.25));
  $('muestramenos').addEventListener('click', () => muestraZoomSet(muestraZoom / 1.25));
  addEventListener('keydown', (e) => { if (e.code === 'ArrowLeft') muestraShow(muestraIdx - 1); else if (e.code === 'ArrowRight') muestraShow(muestraIdx + 1); });
  addEventListener('wheel', (e) => muestraZoomSet(muestraZoom * (e.deltaY < 0 ? 1.15 : 1 / 1.15)), { passive: true });
  addEventListener('resize', muestraResize);
  muestraShow(0); muestraResize();
}

function muestraShow(i) {
  muestraIdx = (i + MUESTRA.length) % MUESTRA.length;
  const def = MUESTRA[muestraIdx], p = def.build();
  $('muestranom').textContent = def.nombre; $('muestratxt').textContent = def.texto; $('muestranum').textContent = (muestraIdx + 1) + ' / ' + MUESTRA.length;
  if (muestraPieza) muestraScene.remove(muestraPieza);
  muestraPieza = muestraPlano = null;
  if (typeof p === 'function') { muestraPlano = p; $('muestra2d').classList.remove('hidden'); drawPlano(); return; }   // plano 2D
  $('muestra2d').classList.add('hidden');
  muestraPieza = p; p.position.y = 0.2; p.rotation.y = 0; muestraScene.add(p);
  const bb = new THREE.Box3().setFromObject(p), s = bb.getSize(new THREE.Vector3());
  muestraFit = Math.max(s.x, s.y, s.z) * 1.9 + 2.2; muestraTy = (bb.min.y + bb.max.y) / 2;
}
function muestraZoomSet(z) { muestraZoom = clamp(z, 0.6, 3); if (muestraPlano) drawPlano(); }
function muestraResize() { muestraCam.aspect = canvas.clientWidth / canvas.clientHeight; muestraCam.updateProjectionMatrix(); if (muestraPlano) drawPlano(); }
function stepMuestra(dt) {   // un paso de la galería: gira la pieza, la anima y dibuja su escena
  muestraT += dt;
  if (muestraPieza) { muestraPieza.rotation.y += dt * 0.6; if (muestraPieza.userData.update) muestraPieza.userData.update(muestraT); }
  const d = muestraFit / muestraZoom;
  muestraCam.position.set(0, muestraTy + d * 0.3, d); muestraCam.lookAt(0, muestraTy, 0);
  renderer.setRenderTarget(null); renderer.render(muestraScene, muestraCam);
}

// ---- planos 2D ----
function drawPlano() {
  const c = $('muestra2d'), dpr = Math.min(devicePixelRatio || 1, 2), W = innerWidth, H = innerHeight;
  c.width = Math.round(W * dpr); c.height = Math.round(H * dpr);
  const g = c.getContext('2d'); g.setTransform(dpr, 0, 0, dpr, 0, 0); g.fillStyle = '#141826'; g.fillRect(0, 0, W, H);
  g.translate(W / 2, H / 2); g.scale(muestraZoom, muestraZoom); g.translate(-W / 2, -H / 2);
  muestraPlano(g, W, H);
}
// Plano del mundo: 17×17 pantallas. Centro 3×3 en el medio; en cada lado la región (3×3) y su mazmorra, con un hueco entre ambas.
// Los rótulos van por fuera de los bloques, con una línea guía; el del centro va dentro del bloque central.
function drawPlanoMundo(g, W, H) {
  const n = 17, top = 70, bot = 74, c = Math.min((W - 24) / n, (H - top - bot) / n), ox = (W - c * n) / 2, oy = top + (H - top - bot - c * n) / 2;
  const C = REGION_COLORS, X = (v) => ox + v * c, Y = (v) => oy + v * c;
  for (const [x, y, w, h, col, osc] of [   // [x, y, ancho, alto, color, color alternado]
    [7, 7, 3, 3, '#8a8f9c', '#6b7080'],
    [7, 4, 3, 3, cssHex(C.selva), '#3d9a39'], [7, 0, 3, 4, '#2f7a34', '#245c28'],
    [10, 7, 3, 3, cssHex(C.desierto), '#c9832c'], [13, 7, 4, 3, '#a86a22', '#8a5519'],
    [4, 7, 3, 3, cssHex(C.nieve), '#6fbfe6'], [0, 7, 4, 3, '#4f8fb0', '#3d7392'],
    [7, 10, 3, 3, cssHex(C.costa), '#2768bd'], [7, 13, 3, 4, '#1f4f9a', '#183e7c'],
  ]) for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { g.fillStyle = (i + j) % 2 ? col : osc; g.fillRect(X(x + i) + 1, Y(y + j) + 1, c - 2, c - 2); }   // cada pantalla es un cuadradito
  const hueco = Math.max(3, c * 0.45);   // separación entre cada región y su mazmorra
  g.fillStyle = '#141826';
  g.fillRect(X(7), Y(4) - hueco / 2, 3 * c, hueco); g.fillRect(X(7), Y(13) - hueco / 2, 3 * c, hueco);
  g.fillRect(X(4) - hueco / 2, Y(7), hueco, 3 * c); g.fillRect(X(13) - hueco / 2, Y(7), hueco, 3 * c);
  const rotulo = (lineas, x, y, izq, col, bx, by) => {   // texto fuera del bloque, con línea guía hasta el bloque
    g.font = 'bold 11px system-ui, sans-serif'; g.textBaseline = 'middle'; g.textAlign = 'left';
    const w = Math.max(...lineas.map((l) => g.measureText(l).width)), x0 = izq ? x : x - w, h = lineas.length * 13;
    g.strokeStyle = 'rgba(255,255,255,.5)'; g.lineWidth = 1; g.beginPath(); g.moveTo(bx, by); g.lineTo(izq ? x0 - 4 : x0 + w + 4, y); g.stroke();
    lineas.forEach((l, i) => { g.fillStyle = i ? '#dfe5f2' : col; g.fillText(l, x0, y - h / 2 + 7 + i * 13); });
  };
  rotulo(['Selva'], X(10.4), Y(5.5), true, cssHex(C.selva), X(10), Y(5.5));
  rotulo(['Templo', 'Rey Gloomcrown'], X(10.4), Y(2), true, cssHex(C.selva), X(10), Y(2));
  rotulo(['Nieve'], X(6.6), Y(6.2), false, cssHex(C.nieve), X(5.5), Y(7));
  rotulo(['Castillo', 'Oso'], X(3.6), Y(6.2), false, cssHex(C.nieve), X(2), Y(7));
  rotulo(['Desierto'], X(10.2), Y(10.9), true, cssHex(C.desierto), X(11.5), Y(10));
  rotulo(['Pirámide', 'Escorpión'], X(13), Y(12.9), true, cssHex(C.desierto), X(14.5), Y(10));
  rotulo(['Costa'], X(6.6), Y(11.5), false, cssHex(C.costa), X(7), Y(11.5));
  rotulo(['Fortaleza', 'Cangrejo'], X(6.6), Y(14.5), false, cssHex(C.costa), X(7), Y(14.5));
  const fs = clamp(c * 0.72, 9, 12);   // rótulo del centro, dentro del bloque central
  g.fillStyle = 'rgba(13,16,28,.88)'; g.fillRect(X(7) + 2, Y(8.5) - fs - 5, 3 * c - 4, 2 * fs + 10);
  g.font = 'bold ' + fs + 'px system-ui, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillStyle = '#ffd23c'; g.fillText('Centro', X(8.5), Y(8.5) - fs / 2 - 1); g.fillStyle = '#fff'; g.fillText('Aldea', X(8.5), Y(8.5) + fs / 2 + 1);
  for (const [px, py, col] of [[8.5, 7, C.selva], [10, 8.5, C.desierto], [7, 8.5, C.nieve], [8.5, 10, C.costa]]) {   // portales, en el borde del centro
    g.beginPath(); g.arc(X(px), Y(py), c * 0.5, 0, TAU); g.fillStyle = cssHex(col); g.fill();
    g.lineWidth = 2; g.strokeStyle = '#fff'; g.stroke();
  }
}
// Plano del centro: las 9 pantallas con sus portales y, a la derecha, la aldea V casilla por casilla (mapa real de SCREENS).
function drawPlanoCentro(g, W, H) {
  const V = SCREENS.find((s) => s.id === 'V').map, top = 70, bot = 74, avail = H - top - bot;
  const cell = Math.min(avail / 15, (W * 0.62) / 20), mx = W - 16 - cell * 20, my = top + (avail - cell * 15) / 2;
  const C = REGION_COLORS, lado = Math.min(avail, mx - 40 - 150), gx = 20, gy = top + (avail - lado) / 2, gs = lado / 3;
  const ids = [['F3', 'F1', 'F2'], ['F4', 'V', 'F5'], ['F6', 'F7', 'F8']];
  for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) {
    g.fillStyle = ids[j][i] === 'V' ? '#5fae4a' : '#3c4356'; g.fillRect(gx + i * gs + 2, gy + j * gs + 2, gs - 4, gs - 4);
    g.strokeStyle = '#8a90a8'; g.lineWidth = 1; g.strokeRect(gx + i * gs + 2, gy + j * gs + 2, gs - 4, gs - 4);
    g.fillStyle = '#fff'; g.font = 'bold ' + Math.max(12, gs * 0.26) + 'px system-ui, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText(ids[j][i], gx + (i + 0.5) * gs, gy + (j + 0.5) * gs);
  }
  for (const [px, py, col] of [[1.5, 0, C.selva], [0, 1.5, C.nieve], [3, 1.5, C.desierto], [1.5, 3, C.costa]]) {   // portales en el borde exterior
    g.beginPath(); g.arc(gx + px * gs, gy + py * gs, gs * 0.16, 0, TAU); g.fillStyle = cssHex(col); g.fill();
    g.lineWidth = 2; g.strokeStyle = '#fff'; g.stroke();
  }
  // la aldea, casilla por casilla
  const col = { '#': '#4b5263', '.': '#5fae4a', ',': '#d9b779', h: '#b5533c', u: '#3d8fd1', l: '#ffd23c', w: '#8a8f9a', t: '#2f7a34', s: '#8a5a2b', P: '#ffffff' };
  for (let r = 0; r < 15; r++) for (let c = 0; c < 20; c++) {
    const ch = r === 14 && c >= 9 && c <= 11 ? ',' : V[r][c];   // salida sur abierta solo en el dibujo
    g.fillStyle = col[ch] || '#ff8a00'; g.fillRect(mx + c * cell, my + r * cell, cell - 1, cell - 1);
    if ('MNOPTL'.includes(ch) || ch === 'P') { g.fillStyle = '#2b2f45'; g.font = 'bold ' + cell * 0.62 + 'px system-ui, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(ch, mx + (c + 0.5) * cell, my + (r + 0.5) * cell); }
  }
  g.strokeStyle = '#fff'; g.lineWidth = 2; g.strokeRect(mx + 9 * cell, my + 14 * cell, 3 * cell, cell);   // la salida sur, marcada
  g.fillStyle = '#d9b779'; g.beginPath(); g.moveTo(mx + 10.5 * cell, my + 15 * cell + 2); g.lineTo(mx + 10.5 * cell - 6, my + 15 * cell + 9); g.lineTo(mx + 10.5 * cell + 6, my + 15 * cell + 9); g.fill();
  const mark = (c, r, fn) => { g.save(); g.translate(mx + (c + 0.5) * cell, my + (r + 0.5) * cell); fn(); g.restore(); };
  mark(12, 7, () => { g.fillStyle = '#8a5a2b'; g.fillRect(-cell * 0.45, -cell * 0.4, cell * 0.9, cell * 0.8); g.fillStyle = '#fff8e0'; g.fillRect(-cell * 0.3, -cell * 0.25, cell * 0.6, cell * 0.5); });   // tablón, junto a la fuente
  for (const [c, r, k] of [[8, 0, 'selva'], [19, 6, 'desierto'], [0, 6, 'nieve'], [8, 13, 'costa']]) mark(c, r, () => { g.beginPath(); g.arc(0, 0, cell * 0.42, 0, TAU); g.fillStyle = cssHex(C[k]); g.fill(); g.lineWidth = 1.5; g.strokeStyle = '#fff'; g.stroke(); });   // un mojón por salida
  for (const [c, r] of [[4, 5], [15, 4], [15, 12], [4, 13]]) mark(c, r, () => { g.setLineDash([3, 2]); g.lineWidth = 2; g.strokeStyle = '#fff'; g.strokeRect(-cell * 0.45, -cell * 0.45, cell * 0.9, cell * 0.9); g.setLineDash([]); g.fillStyle = '#fff'; g.font = 'bold ' + cell * 0.55 + 'px system-ui, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('L', 0, 0); });   // 4 lotes libres
  // leyenda
  const lx = gx + lado + 16, ly = gy + 8, it = [[col.h, 'Casa'], [col[','], 'Camino'], [col['.'], 'Pasto'], [col.u, 'Fuente'], ['#ff8a00', 'NPC'], ['#8a5a2b', 'Tablón'], ['#4fc34a', 'Mojón'], ['#fff', 'Lote libre'], ['#fff', 'Salida sur']];
  g.textAlign = 'left'; g.textBaseline = 'middle'; g.font = 'bold 12px system-ui, sans-serif';
  it.forEach(([cc, txt], i) => { const y = ly + i * 20; g.fillStyle = cc; g.fillRect(lx, y - 6, 12, 12); g.fillStyle = '#fff'; g.fillText(txt, lx + 18, y); });
}
if (MUESTRA_ON) startMuestra();
