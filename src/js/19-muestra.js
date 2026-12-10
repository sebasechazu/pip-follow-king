// ============================================================
//  MUESTRA: galería de piezas. Se abre con ?muestra en la URL; sin el parámetro el juego no cambia.
//  Para agregar una pieza: una entrada en MUESTRA con nombre, texto y build() que devuelve un Object3D
//  (opcionalmente con userData.update(t) para animarla) o una función (g, W, H) que dibuja un plano 2D.
// ============================================================
const MUESTRA = [
  { nombre: 'Portal cerrado', texto: 'Puerta redonda de piedra con la gema gris y apagada.', build: () => buildPortal(null) },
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
  { nombre: 'Sapo actual · referencia', texto: 'Enemigo del juego actual, para comparar el tamaño con los nuevos.', build: () => buildToad().root },
  { nombre: 'Minimapa · en juego', texto: 'Sobre el juego real: la región del centro en 3×3, visitadas en claro, el resto oscuro.', juego: true },
  { nombre: 'Minimapa · mapa grande', texto: 'El mapa grande sobre el juego: las 5 regiones, el portal norte abierto y las 4 gemas vacías.', juego: true, mapa: true },
];
// Los 8 enemigos nuevos: una pieza por enemigo, con su región y cómo se pelea. Quedan en reposo; el botón Ver ataque / Ver reposo muestra el ataque.
const ENEMIGOS_MUESTRA = [
  ['Mono', 'Selva', 'Tira cocos en arco.', buildMono],
  ['Serpiente', 'Selva', 'Escondida en el pasto, muerde al pasar.', buildSerpiente],
  ['Escarabajo', 'Desierto', 'Rueda en línea: se le pega de costado.', buildEscarabajo],
  ['Momia', 'Desierto', 'Lenta; se rearma si no la rematás.', buildMomia],
  ['Pingüino', 'Nieve', 'Se desliza sobre el hielo.', buildPinguino],
  ['Lobo de las nieves', 'Nieve', 'Atacan de a dos.', buildLobo],
  ['Gaviota', 'Costa', 'Cae en picada.', buildGaviota],
  ['Pulpo', 'Costa', 'Tira tinta y frena a Pip.', buildPulpo],
].map(([nombre, region, texto, build]) => ({ nombre: nombre + ' · ' + region, texto, atk: true, build: () => { const e = build(); e.root.userData.update = (t) => e.pose(t, { on: muestraAtk, t: muestraAtkT }); return e.root; } }));
MUESTRA.splice(13, 0, ...ENEMIGOS_MUESTRA);   // después de los planos, antes del sapo de referencia
// Los 3 jefes nuevos, los 4 personajes de los portales y Pip con la ropa nueva: una pieza cada uno, al final de la galería.
const JEFES_MUESTRA = [
  ['Escorpión', 'Desierto', 'Ataque: clava la cola en el piso y queda trabado; el anillo del piso marca dónde va a salir cuando se entierra.', buildEscorpion],
  ['Oso', 'Nieve', 'Ataque: se para en dos patas y da un pisotón. Al lado, una estalactita de hielo con su sombra redonda en el piso.', buildOso],
  ['Cangrejo', 'Costa', 'Ataque: cierra las pinzas y se cubre de frente.', buildCangrejo],
].map(([nombre, region, texto, build]) => ({ nombre: nombre + ' · ' + region, texto, atk: true, build: () => { const e = build(); e.root.userData.update = (t) => e.pose(t, { on: muestraAtk, t: muestraAtkT }); return e.root; } }));
const PERSONAJES_MUESTRA = [
  ['Tula, exploradora', 'El cerro ronca de noche. El Rey se despertó y su templo está otra vez lleno de criaturas.', buildTula],
  ['Kadir, mercader nómade', 'El escorpión no deja cruzar las dunas. Las caravanas no llegan desde hace semanas.', buildKadir],
  ['Ivo, pastor', 'El oso bajó de la montaña. Con cada rugido se caen las estalactitas del castillo.', buildIvo],
  ['Marina, pescadora', 'La marea no baja nunca. El cangrejo de la fortaleza tiene el mar agarrado de las pinzas.', buildMarina],
].map(([nombre, texto, build]) => ({ nombre, texto, build: () => build().root }));
const PIP_MUESTRA = [   // ropa que todavía no está en la tienda: solo se ve acá
  ['turbante', 'capa-arena', 'Turbante y capa arena (desierto)'],
  ['gorro-piel', 'capa-blanca', 'Gorro de piel y capa blanca (nieve)'],
  ['sombrero-capitan', 'capa-azul', 'Sombrero de capitán y capa azul (costa)'],
].map(([hat, cape, texto]) => ({ nombre: 'Pip · ' + texto, texto, build: () => { const h = buildHero({ ...defaultWear(), hat, cape }); h.root.userData.update = (t) => idlePose(h, t); return h.root; } }));
MUESTRA.push(...JEFES_MUESTRA, ...PERSONAJES_MUESTRA, ...PIP_MUESTRA);

// ---- dioramas de región (M4): un pedazo de 6×6 casillas de cada región, con su piso, su decorado y su luz ----
const DIORAMA_N = 6;   // el diorama es de 6×6 casillas
const DIORAMA_TEMA = {
  selva: { nombre: 'Selva', texto: 'Pasto oscuro y húmedo, palmeras de hojas grandes, lianas, flores fuertes y un charco. Luz cálida y verde.', enemy: buildMono, wear: null, pip: [1.9, 2.6], foe: [4.4, 2.3] },
  'desierto': { nombre: 'Desierto', texto: 'Arena con ondas de duna, cactus, rocas rojizas, huesos y un pedazo de la pirámide al fondo. Luz fuerte y cálida.', enemy: buildEscarabajo, wear: { hat: 'turbante', cape: 'capa-arena' }, pip: [2.5, 2.8], foe: [4.4, 3.5] },
  nieve: { nombre: 'Nieve', texto: 'Nieve con huellas, pinos nevados, rocas con hielo y un parche de hielo liso. Luz fría y azulada.', enemy: buildPinguino, wear: { hat: 'gorro-piel', cape: 'capa-blanca' }, pip: [1.8, 2.5], foe: [4.1, 2.2] },
  costa: { nombre: 'Costa', texto: 'Arena clara, mar con orilla, palmeras bajas, conchas y un muelle corto. Luz clara y celeste.', enemy: buildGaviota, wear: { hat: 'sombrero-capitan', cape: 'capa-azul' }, pip: [2.2, 4.4], foe: [4.3, 1.5] },
};
const DIORAMAS_MUESTRA = Object.entries(DIORAMA_TEMA).map(([region, d]) => ({
  nombre: 'Diorama · ' + d.nombre, texto: d.texto, diorama: true, region,
  build: () => buildDiorama(region, d),
}));
MUESTRA.push(...DIORAMAS_MUESTRA);

// Un diorama: el piso de la región (pintado como el del juego), su decorado, Pip con la ropa de la región y un enemigo suyo, para la escala.
function buildDiorama(region, d) {
  const N = DIORAMA_N, px = 48, root = new THREE.Group();
  const cv = document.createElement('canvas'); cv.width = cv.height = N * px;
  pintarSueloRegion(cv.getContext('2d'), region, N, px, 31 + region.length * 7);
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(N, N), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.85, envMapIntensity: 0.25 }));
  floor.rotation.x = -Math.PI / 2; floor.position.set(N / 2, 0, N / 2); floor.receiveShadow = true;
  root.add(floor);
  const base = new THREE.Mesh(new THREE.BoxGeometry(N, 0.5, N), new THREE.MeshStandardMaterial({ color: 0x3a2f24, roughness: 1 }));
  base.position.set(N / 2, -0.27, N / 2); base.receiveShadow = true;   // el diorama es un bloque de terreno, no un piso flotante
  root.add(base);
  const B = new Builder();
  decorRegion(B, region, N, rng(917 + region.length * 131));
  root.add(B.buildChunks(CHUNK));
  if (region === 'costa') root.add(buildAguaCosta(N));
  if (region === 'nieve') root.add(buildHieloParche(2.9, 4.3, 0.95));
  const pip = buildHero(d.wear ? { ...defaultWear(), ...d.wear } : defaultWear());
  pip.root.position.set(d.pip[0], 0, d.pip[1]); pip.root.rotation.y = 0.3;
  root.add(pip.root);
  const foe = d.enemy();
  foe.root.position.set(d.foe[0], 0, d.foe[1]); foe.root.rotation.y = -0.45;
  root.add(foe.root);
  root.userData.update = (t) => { idlePose(pip, t); foe.pose(t, { on: false, t: 0 }); };
  return root;
}


let muestraScene = null, muestraCam = null, muestraPieza = null, muestraPlano = null, muestraIdx = 0, muestraZoom = 1, muestraT = 0, muestraFit = 6, muestraTy = 1.2;
let muestraAtk = false, muestraAtkT = 0;   // ataque: solo lo alterna el botón, que dice Ver ataque o Ver reposo según lo que se esté viendo
let muestraJuego = false;   // la pieza actual se dibuja sobre el juego real (mundo, HUD y minimapa)
let muestraDiorama = false, muestraDioramaCentro = { x: 3, z: 3 };   // la pieza actual es un diorama: no gira y usa la cámara del juego
let muestraHemi = null, muestraSun = null, muestraPiso = null, muestraPedestal = null;
function muestraAtkSet(v) { muestraAtk = v ?? !muestraAtk; muestraAtkT = 0; $('muestraatk').textContent = muestraAtk ? 'Ver reposo' : 'Ver ataque'; }

function startMuestra() {
  document.body.classList.add('muestra');
  S.mode = 'muestra';
  const ui = document.createElement('div'); ui.id = 'muestra';
  ui.innerHTML = '<style>' +
    '#muestra{position:fixed;inset:0;z-index:30;pointer-events:none}' +
    'body.muestra #title,body.muestra:not(.juego) #touch,body.muestra:not(.juego) #mute,body.muestra:not(.juego) #full{display:none!important}' +
    '#muestra.juego #muestrainfo{display:none}' +
    '#muestrajuego{display:none;font-weight:800;font-size:14px;max-width:38%}' + '#muestra.juego #muestrajuego{display:block}' +
    'body.muestra{--mm:calc(var(--u)*13);--mmr:calc(var(--u)*2);--mmt:calc(var(--u)*1.6);--b:calc(var(--u)*4.4)}' +
    'body.muestra:has(#touch:not(.hidden)){--mm:calc(var(--px)*16);--mmr:calc(var(--px)*1);--mmt:calc(var(--px)*1);--b:calc(var(--px)*5.5)}' +
    '#mm{position:absolute;right:var(--mmr);top:var(--mmt);width:var(--mm);height:var(--mm);background:rgba(13,16,28,.6);border:calc(var(--u)*.25) solid rgba(255,255,255,.6);border-radius:calc(var(--u)*1);pointer-events:auto;overflow:hidden}' +
    '#mm:not(.panel){opacity:.8}' +
    'body:has(#touch:not(.hidden)) #mm:not(.panel){border-width:calc(var(--px)*.25);border-radius:calc(var(--px)*1)}' +
    'body.muestra:not(.juego) #mmmenu{display:none}' +
    '#mmmenu{position:absolute;right:calc(var(--mmr) + var(--mm) + var(--b)*.15);top:var(--mmt);display:flex;flex-direction:column;gap:calc(var(--b)*.15);z-index:6}' +
    '#mmbtn{width:var(--b);height:var(--b);border-radius:50%;border:0;background:#1b2033cc;display:grid;place-items:center;padding:0}' +
    '#mmbtn svg{width:55%;height:55%}' +
    '#mmdrop{display:none;flex-direction:column;gap:calc(var(--b)*.15)}' +
    '#mmmenu.open #mmdrop{display:flex}' +
    '#mmdrop button{position:static}' +
    '#mm.panel{inset:0;width:auto;height:auto;border:0;border-radius:0;background:rgba(13,16,28,.82);display:grid;place-items:center}' +
    '#mm.panel>div{width:min(92cqw,150cqh);height:80cqh;display:flex;flex-direction:column;background:#141826;border-radius:calc(var(--u)*1.6);overflow:hidden}' +
    '#mm canvas{width:100%;flex:1;min-height:0}' +
    '#mm b{display:block;padding:6px 0 8px;text-align:center;font-size:max(13px,calc(var(--px)*2.4));color:#ffd23c}' +
    '#muestra2d{position:absolute;inset:0;width:100%;height:100%;background:#141826}' +
    '#muestrainfo{position:absolute;left:0;right:0;top:0;padding:8px 12px 14px;background:linear-gradient(#0d101cee,#0d101c00);color:#fff;text-align:center}' +
    '#muestrafila{display:flex;justify-content:center;align-items:baseline;gap:10px}' +
    '#muestranom{font-size:20px;font-weight:900;color:#ffd23c;line-height:1.15}' +
    '#muestranum{font-size:14px;font-weight:800;opacity:.85;font-style:normal;white-space:nowrap}' +
    '#muestratxt{display:block;font-size:15px;font-weight:700;margin-top:2px;line-height:1.25}' +
    '#muestrabot{position:absolute;left:0;right:0;bottom:0;display:flex;gap:10px;justify-content:center;align-items:center;padding:10px 12px calc(10px + env(safe-area-inset-bottom));pointer-events:auto}' +
    '#muestrabot button{min-width:52px;min-height:52px;font:inherit;font-weight:900;font-size:16px;color:#2b2f45;background:#ffd23c;border:0;border-radius:99px;padding:0 20px;box-shadow:0 4px 0 #c2410c;touch-action:manipulation}' +
    '#upd{bottom:calc(env(safe-area-inset-bottom) + 88px)}' +   // el cartel de versión nueva va arriba de la botonera, no encima
    '#muestrabot button:active{transform:translateY(2px);box-shadow:0 2px 0 #c2410c}' +
    '</style>' +
    '<canvas id="muestra2d" class="hidden"></canvas>' +
    '<div id="muestrainfo"><div id="muestrafila"><b id="muestranom"></b><i id="muestranum"></i></div><span id="muestratxt"></span></div>' +
    '<div id="muestrabot"><button id="muestraant">Anterior</button><button id="muestramenos" aria-label="Alejar">&#8722;</button><button id="muestramas" aria-label="Acercar">+</button><button id="muestraatk">Ver ataque</button><button id="muestrasig">Siguiente</button><span id="muestrajuego"></span></div>';
  document.body.appendChild(ui);
  // Menú desplegable de las piezas sobre el juego: un solo botón a la izquierda del minimapa, con los botones reales del HUD (pausa, pantalla completa y música) adentro.
  const menu = document.createElement('div'); menu.id = 'mmmenu';
  menu.innerHTML = '<button id="mmbtn" aria-label="Menú"><svg viewBox="0 0 24 24"><circle cx="5" cy="12" r="2.4" fill="#fff"/><circle cx="12" cy="12" r="2.4" fill="#fff"/><circle cx="19" cy="12" r="2.4" fill="#fff"/></svg></button><div id="mmdrop"></div>';
  stage.appendChild(menu); $('mmdrop').append($('pbtn'), $('full'), $('mute'));
  $('mmbtn').addEventListener('click', () => menu.classList.toggle('open'));
  menu.addEventListener('click', (e) => { if (!e.target.closest('#mmbtn')) menu.classList.remove('open'); }, true);   // elegir uno cierra
  addEventListener('pointerdown', (e) => { if (!menu.contains(e.target)) menu.classList.remove('open'); });   // tocar afuera cierra

  muestraScene = new THREE.Scene(); muestraScene.background = new THREE.Color(0x1c2032);   // sin el entorno del juego: luz más baja, ninguna pieza se lava
  muestraCam = new THREE.PerspectiveCamera(30, 1, 0.1, 100);
  muestraHemi = new THREE.HemisphereLight(0xffffff, 0x9a9a9a, 0.8); muestraSun = new THREE.DirectionalLight(0xffffff, 1.15);
  muestraSun.position.set(-4, 9, 6); muestraSun.castShadow = true; muestraSun.shadow.mapSize.set(1024, 1024);
  Object.assign(muestraSun.shadow.camera, { left: -6, right: 6, top: 6, bottom: -6, near: 1, far: 30 }); muestraSun.shadow.bias = -0.0004; muestraSun.shadow.normalBias = 0.03;
  muestraPiso = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), new THREE.MeshStandardMaterial({ color: 0x55575c, roughness: 0.9 })); muestraPiso.rotation.x = -Math.PI / 2; muestraPiso.receiveShadow = true;
  muestraPedestal = new THREE.Mesh(new THREE.CylinderGeometry(1.9, 2.1, 0.2, 40), new THREE.MeshStandardMaterial({ color: 0x8f8f8f, roughness: 0.85 })); muestraPedestal.position.y = 0.1; muestraPedestal.castShadow = muestraPedestal.receiveShadow = true;
  muestraScene.add(muestraHemi, muestraSun, muestraSun.target, muestraPiso, muestraPedestal);

  $('muestraant').addEventListener('click', () => muestraShow(muestraIdx - 1));
  $('muestrasig').addEventListener('click', () => muestraShow(muestraIdx + 1));
  $('muestraatk').addEventListener('click', () => muestraAtkSet());
  $('muestramas').addEventListener('click', () => muestraZoomSet(muestraZoom * 1.25));
  $('muestramenos').addEventListener('click', () => muestraZoomSet(muestraZoom / 1.25));
  addEventListener('keydown', (e) => { if (e.code === 'ArrowLeft') muestraShow(muestraIdx - 1); else if (e.code === 'ArrowRight') muestraShow(muestraIdx + 1); });
  addEventListener('wheel', (e) => muestraZoomSet(muestraZoom * (e.deltaY < 0 ? 1.15 : 1 / 1.15)), { passive: true });
  addEventListener('resize', muestraResize);
  muestraShow(0); muestraResize();
}

function muestraShow(i) {
  muestraIdx = (i + MUESTRA.length) % MUESTRA.length;
  const def = MUESTRA[muestraIdx], p = def.juego ? null : def.build();
  muestraDiorama = !!def.diorama;
  $('muestrajuego').textContent = def.nombre + ' · ' + (muestraIdx + 1) + ' / ' + MUESTRA.length;
  if (typeof p !== 'function') muestraAtkSet(false);   // cada pieza arranca en reposo
  $('muestraatk').classList.toggle('hidden', !def.atk);   // en cada pieza, solo los botones que hacen algo: el ataque en los enemigos, el zoom fuera del juego
  $('muestramas').classList.toggle('hidden', !!def.juego); $('muestramenos').classList.toggle('hidden', !!def.juego);
  $('muestranom').textContent = def.nombre; $('muestratxt').textContent = def.texto; $('muestranum').textContent = (muestraIdx + 1) + ' / ' + MUESTRA.length;
  if (muestraPieza) muestraScene.remove(muestraPieza);
  muestraPieza = muestraPlano = null;
  muestraJuegoSet(!!def.juego, !!def.mapa);
  if (def.juego) return;
  if (typeof p === 'function') { muestraPlano = p; $('muestra2d').classList.remove('hidden'); drawPlano(); return; }   // plano 2D
  $('muestra2d').classList.add('hidden');
  muestraPieza = p; p.rotation.y = 0; if (!muestraDiorama) p.position.y = 0.2; muestraScene.add(p);
  muestraPiezaSet(def);
  const bb = new THREE.Box3().setFromObject(p), s = bb.getSize(new THREE.Vector3());
  if (muestraDiorama) muestraFitDiorama(bb);
  else { muestraFit = Math.max(s.x, s.y, s.z) * 1.9 + 2.2; muestraTy = (bb.min.y + bb.max.y) / 2; }
}
// Luz y fondo de la pieza: las dioramas usan la luz de su región; las demás, la de la galería.
function muestraPiezaSet(def) {
  muestraPedestal.visible = !def.diorama; muestraPiso.visible = !def.diorama;
  muestraScene.environment = def.diorama ? scene.environment : null;   // solo los dioramas usan el entorno del juego
  if (def.diorama) {
    const L = REGION_LUZ[def.region];
    muestraHemi.color.setHex(L.sky); muestraHemi.groundColor.setHex(L.gnd); muestraHemi.intensity = L.hi;
    muestraSun.color.setHex(L.sun); muestraSun.intensity = L.si; muestraScene.background.setHex(L.bg);
    muestraCam.fov = FOV; muestraCam.updateProjectionMatrix();
  } else {
    muestraHemi.color.setHex(0xffffff); muestraHemi.groundColor.setHex(0x9a9a9a); muestraHemi.intensity = 0.8;
    muestraSun.color.setHex(0xffffff); muestraSun.intensity = 1.15; muestraScene.background.setHex(0x1c2032);
    muestraCam.fov = 30; muestraCam.updateProjectionMatrix();
    muestraSun.position.set(-4, 9, 6); muestraSun.target.position.set(0, 0, 0); muestraSun.target.updateMatrixWorld();
    Object.assign(muestraSun.shadow.camera, { left: -6, right: 6, top: 6, bottom: -6, near: 1, far: 30 }); muestraSun.shadow.camera.updateProjectionMatrix();
  }
}
// La distancia mínima que deja ver el diorama entero, con la cámara del juego (TILT y FOV).
function muestraFitDiorama(bb) {
  const cx = (bb.min.x + bb.max.x) / 2, cz = (bb.min.z + bb.max.z) / 2;
  muestraDioramaCentro = { x: cx, z: cz };
  muestraSun.position.set(cx - 5, 15, cz + 6); muestraSun.target.position.set(cx, 0, cz); muestraSun.target.updateMatrixWorld();
  Object.assign(muestraSun.shadow.camera, { left: -9, right: 9, top: 9, bottom: -9, near: 1, far: 40 }); muestraSun.shadow.camera.updateProjectionMatrix();
  const pts = [];   // el piso entero y la altura del decorado del fondo: lo demás se puede asomar, como en el juego
  for (const x of [bb.min.x, bb.max.x]) for (const z of [bb.min.z, bb.max.z]) pts.push(new THREE.Vector3(x, 0, z));
  for (const x of [bb.min.x, bb.max.x]) pts.push(new THREE.Vector3(x, bb.max.y, bb.min.z));
  const c = new THREE.PerspectiveCamera(FOV, muestraCam.aspect, 0.1, 100);
  let lo = 2, hi = 80;
  for (let i = 0; i < 24; i++) {
    const mid = (lo + hi) / 2;
    c.position.set(cx, Math.sin(TILT) * mid, cz + Math.cos(TILT) * mid);
    c.lookAt(cx, 0, cz); c.updateMatrixWorld();
    const ok = pts.every((p) => { const v = p.clone().project(c); return Math.abs(v.x) < 0.99 && Math.abs(v.y) < 0.99; });
    if (ok) hi = mid; else lo = mid;
  }
  muestraFit = hi * 1.05;
}
function muestraZoomSet(z) { muestraZoom = clamp(z, 0.6, 3); if (muestraPlano) drawPlano(); }
function muestraResize() { muestraCam.aspect = canvas.clientWidth / canvas.clientHeight; muestraCam.updateProjectionMatrix(); if (muestraPlano) drawPlano(); if (muestraJuego) muestraOverlay(MUESTRA[muestraIdx].mapa); else if (muestraDiorama && muestraPieza) muestraFitDiorama(new THREE.Box3().setFromObject(muestraPieza)); }
// Piezas sobre el juego real: el mundo de newGame() con Pip en la plaza, el HUD y los botones visibles, y encima el minimapa o el mapa grande dentro del escenario.
function muestraJuegoSet(on, mapa) {
  muestraJuego = on;
  $('muestra').classList.toggle('juego', on); document.body.classList.toggle('juego', on);
  $('hud').classList.toggle('hidden', !on); $('pbtn').classList.toggle('hidden', !on);
  $('mm')?.remove();
  if (!on) { stage.append($('mute'), $('pbtn'), $('full')); return; }   // fuera del juego los botones vuelven a su lugar
  $('mmdrop').append($('pbtn'), $('full'), $('mute'));
  newGame(); S.mode = 'muestra';
  const v = S.screens.find((s) => s.id === 'V');
  Object.assign(S.p, { x: v.ox + 10.5, z: v.oz + 9.5, coins: 12, acorns: 2 });   // Pip al pie de la fuente, en la plaza
  S.p.root.position.set(S.p.x, 0, S.p.z); S.cam.snap = true;
  setObjective(); updateHUD();
  muestraOverlay(mapa);
}
function muestraOverlay(mapa) {   // el minimapa o el panel, como HTML dentro de #stage, con las medidas del HUD (--u / --px)
  $('mm')?.remove();
  const d = document.createElement('div'); d.id = 'mm'; if (mapa) d.className = 'panel';
  d.innerHTML = mapa ? '<div><b>Tocá para cerrar</b><canvas></canvas></div>' : '<canvas></canvas>';   // el aviso va arriba: abajo lo tapa la barra de la galería
  stage.appendChild(d);
  const c = d.querySelector('canvas'), w = c.clientWidth, h = c.clientHeight, dpr = Math.min(devicePixelRatio || 1, 2);
  c.width = Math.round(w * dpr); c.height = Math.round(h * dpr);
  const g = c.getContext('2d'); g.setTransform(dpr, 0, 0, dpr, 0, 0);
  if (mapa) drawPlanoMundo(g, w, h, 10, 10, true); else drawMinimapa(g, w, h);
}
function stepMuestra(dt) {   // un paso de la galería: gira la pieza, la anima y dibuja su escena
  if (muestraJuego) {   // el juego real: el mundo se anima y se dibuja como en la partida
    tick(dt); renderer.setRenderTarget(rt); renderer.render(scene, camera); renderer.setRenderTarget(null); renderer.render(postScene, postCam); return;
  }
  muestraT += dt;
  if (muestraAtk) muestraAtkT += dt;
  if (muestraPieza) { if (!muestraDiorama) muestraPieza.rotation.y += dt * 0.6; if (muestraPieza.userData.update) muestraPieza.userData.update(muestraT); }
  const d = muestraFit / muestraZoom;
  if (muestraDiorama) {   // cámara del juego: inclinada y fija, como la de la partida
    const c = muestraDioramaCentro;
    muestraCam.position.set(c.x, Math.sin(TILT) * d, c.z + Math.cos(TILT) * d); muestraCam.lookAt(c.x, 0, c.z);
  } else { muestraCam.position.set(0, muestraTy + d * 0.3, d); muestraCam.lookAt(0, muestraTy, 0); }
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
function drawPlanoMundo(g, W, H, top = 70, bot = 74, juego = false) {
  const n = 17, c = Math.min((W - 24) / n, (H - top - bot) / n), ox = (W - c * n) / 2, oy = top + (H - top - bot - c * n) / 2;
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
  [[8.5, 7, 'selva'], [10, 8.5, 'desierto'], [7, 8.5, 'nieve'], [8.5, 10, 'costa']].forEach(([px, py, k], i) => {   // portales, en el borde del centro
    const abierto = !juego || i === 0;   // en el juego: el norte abierto y los otros tres cerrados
    g.beginPath(); g.arc(X(px), Y(py), c * 0.5, 0, TAU); g.fillStyle = abierto ? cssHex(C[k]) : cssHex(GEM_OFF); g.fill();
    g.lineWidth = 2; g.strokeStyle = abierto ? '#fff' : '#8a90a8'; g.stroke();
  });
  if (juego) {   // la región actual resaltada y las 4 gemas vacías, en el hueco de arriba a la izquierda
    g.strokeStyle = '#ffd23c'; g.lineWidth = Math.max(2, c * 0.12); g.strokeRect(X(7), Y(7), 3 * c, 3 * c);
    g.font = 'bold 11px system-ui, sans-serif'; g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillStyle = '#fff'; g.fillText('Gemas', X(0.2), Y(1.3));
    REGION_ORDER.forEach((k, i) => { g.beginPath(); g.arc(X(0.55 + i * 0.8), Y(2.4), c * 0.3, 0, TAU); g.fillStyle = cssHex(GEM_OFF); g.fill(); g.lineWidth = 1.5; g.strokeStyle = '#8a90a8'; g.stroke(); });
  }
}
// Colores de las casillas de los mapas (plano del centro y minimapa): lo que no está en la tabla es pasto.
const MAPA_COL = { '#': '#4b5263', '.': '#5fae4a', ',': '#d9b779', h: '#b5533c', u: '#3d8fd1', l: '#ffd23c', w: '#8a8f9a', t: '#2f7a34', s: '#8a5a2b', P: '#ffffff', '~': '#3d8fd1', b: '#2f7a34', r: '#8a8f9a', o: '#8a5a2b', c: '#8a5a2b', X: '#4b5263' };
const mapaFilas = (s) => s.id === 'V' ? s.map.map((f, r) => r === 14 ? '.........,,,........' : f) : s.map;   // sin muro al sur: la aldea queda rodeada de bosque por los cuatro lados (solo en el dibujo)
// Plano del centro: las 9 pantallas con sus portales y, a la derecha, la aldea V casilla por casilla (mapa real de SCREENS).
function drawPlanoCentro(g, W, H) {
  const V = mapaFilas(SCREENS.find((s) => s.id === 'V')), top = 70, bot = 74, avail = H - top - bot;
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
  const col = MAPA_COL;
  for (let r = 0; r < 15; r++) for (let c = 0; c < 20; c++) {
    const ch = V[r][c];
    g.fillStyle = col[ch] || '#ff8a00'; g.fillRect(mx + c * cell, my + r * cell, cell - 1, cell - 1);
    if ('MNOPTL'.includes(ch) || ch === 'P') { g.fillStyle = '#2b2f45'; g.font = 'bold ' + cell * 0.62 + 'px system-ui, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(ch, mx + (c + 0.5) * cell, my + (r + 0.5) * cell); }
  }
  g.fillStyle = '#d9b779'; g.beginPath(); g.moveTo(mx + 10.5 * cell, my + 15 * cell + 2); g.lineTo(mx + 10.5 * cell - 6, my + 15 * cell + 9); g.lineTo(mx + 10.5 * cell + 6, my + 15 * cell + 9); g.fill();
  const mark = (c, r, fn) => { g.save(); g.translate(mx + (c + 0.5) * cell, my + (r + 0.5) * cell); fn(); g.restore(); };
  mark(12, 7, () => { g.fillStyle = '#8a5a2b'; g.fillRect(-cell * 0.45, -cell * 0.4, cell * 0.9, cell * 0.8); g.fillStyle = '#fff8e0'; g.fillRect(-cell * 0.3, -cell * 0.25, cell * 0.6, cell * 0.5); });   // tablón, junto a la fuente
  for (const [c, r, k] of [[8, 0, 'selva'], [19, 6, 'desierto'], [0, 6, 'nieve'], [8, 13, 'costa']]) mark(c, r, () => { g.beginPath(); g.arc(0, 0, cell * 0.42, 0, TAU); g.fillStyle = cssHex(C[k]); g.fill(); g.lineWidth = 1.5; g.strokeStyle = '#fff'; g.stroke(); });   // un mojón por salida
  for (const [c, r] of [[4, 5], [15, 4], [15, 12], [4, 13]]) mark(c, r, () => { g.setLineDash([3, 2]); g.lineWidth = 2; g.strokeStyle = '#fff'; g.strokeRect(-cell * 0.45, -cell * 0.45, cell * 0.9, cell * 0.9); g.setLineDash([]); g.fillStyle = '#fff'; g.font = 'bold ' + cell * 0.55 + 'px system-ui, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('L', 0, 0); });   // 4 lotes libres
  // leyenda
  const lx = gx + lado + 16, ly = gy + 8, it = [[col.h, 'Casa'], [col[','], 'Camino'], [col['.'], 'Pasto'], [col.u, 'Fuente'], ['#ff8a00', 'NPC'], ['#8a5a2b', 'Tablón'], ['#4fc34a', 'Mojón'], ['#fff', 'Lote libre']];
  g.textAlign = 'left'; g.textBaseline = 'middle'; g.font = 'bold 12px system-ui, sans-serif';
  it.forEach(([cc, txt], i) => { const y = ly + i * 20; g.fillStyle = cc; g.fillRect(lx, y - 6, 12, 12); g.fillStyle = '#fff'; g.fillText(txt, lx + 18, y); });
}
// ---- minimapa de la región del centro ----
// Las 9 pantallas en 3×3 con el terreno simplificado (los colores del plano del centro, sin detalles): visitadas dibujadas, el resto oscuro; la actual con borde;
// el portal norte de F1 con su color porque ya se vio; Pip en su posición real dentro de la pantalla actual.
const MINIMAPA_IDS = [['F3', 'F1', 'F2'], ['F4', 'V', 'F5'], ['F6', 'F7', 'F8']], MINIMAPA_VISTAS = ['V', 'F1', 'F3', 'F4'];
function drawMinimapa(g, W, H) {
  const scr = S.screen, p = W * 0.05, c = (Math.min(W, H) - p * 2) / 3, punto = (cx, cy, r, color, borde) => { g.beginPath(); g.arc(cx, cy, r, 0, TAU); g.fillStyle = color; g.fill(); g.lineWidth = Math.max(1, c * 0.07); g.strokeStyle = borde; g.stroke(); };
  for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) {
    const id = MINIMAPA_IDS[j][i], x = p + i * c, y = p + j * c, vista = MINIMAPA_VISTAS.includes(id);
    if (vista) {
      const m = mapaFilas(S.screens.find((s) => s.id === id)), tw = c / SW, th = c / SH;   // una casilla es un rectángulo de color plano
      for (let r = 0; r < SH; r++) for (let k = 0; k < SW; k++) { g.fillStyle = MAPA_COL[m[r][k]] || MAPA_COL['.']; g.fillRect(x + k * tw, y + r * th, tw + 0.5, th + 0.5); }
    } else { g.fillStyle = '#1b2030'; g.fillRect(x + 1, y + 1, c - 2, c - 2); }
    g.lineWidth = 1; g.strokeStyle = vista ? '#e6ebf7' : '#454d66'; g.strokeRect(x + 1.5, y + 1.5, c - 3, c - 3);
    if (id === scr.id) { g.lineWidth = Math.max(2, c * 0.1); g.strokeStyle = '#ffd23c'; g.strokeRect(x + 1, y + 1, c - 2, c - 2); }
  }
  punto(p + 1.5 * c, p, c * 0.2, cssHex(REGION_COLORS.selva), '#fff');   // portal norte de F1
  punto(p + c + clamp((S.p.x - scr.ox) / SW, 0, 1) * c, p + c + clamp((S.p.z - scr.oz) / SH, 0, 1) * c, Math.max(3, c * 0.18), '#ffd23c', '#fff');   // Pip
}
window.__muestra = { show: (i) => muestraShow(i), atk: (v) => muestraAtkSet(v), idx: () => muestraIdx, conSapo: () => { const t = buildToad().root; t.position.set(1.3, 0.2, 0); muestraScene.add(t); } };   // para las capturas
if (MUESTRA_ON) startMuestra();
