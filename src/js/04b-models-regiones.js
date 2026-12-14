// ============================================================
//  MODELOS DE LAS REGIONES: portales, fuente con gemas, tablón y mojón
//  Armados como los demás modelos (partGeo + piece), listos para usar en el juego.
// ============================================================
const REGION_COLORS = { selva: 0x4fc34a, desierto: 0xf2a03d, nieve: 0x8fd8ff, costa: 0x2f7fe0 };
const REGION_ORDER = ['selva', 'desierto', 'nieve', 'costa'];   // norte, este, oeste, sur
const GEM_OFF = 0x454a55;   // gema apagada: gris oscuro
const cssHex = (n) => '#' + n.toString(16).padStart(6, '0');

// Gema: un rombo con material propio, para poder prenderla y apagarla por instancia.
function gemGeo() { return partGeo('region-gem', () => new Builder().add(GEO.cone, 0xffffff, 0, 0.07, 0, 0.1, 0.14, 0.1).add(GEO.cone, 0xffffff, 0, -0.07, 0, 0.1, 0.14, 0.1, 0, Math.PI)); }
function gem(color, ei = 1.6) {
  const c = color ?? GEM_OFF, m = new THREE.Mesh(gemGeo(), new THREE.MeshStandardMaterial({ color: c, roughness: color ? 0.15 : 0.5, emissive: color ? c : 0x000000, emissiveIntensity: color ? ei : 0 }));
  m.castShadow = true; return m;
}
// Remolino de luz: textura dibujada una vez por color, con el centro más claro y los brazos en el color de la región.
const SWIRL_TEX = new Map();
function swirlTex(color) {
  let t = SWIRL_TEX.get(color); if (t) return t;
  const cv = document.createElement('canvas'); cv.width = cv.height = 256;
  const g = cv.getContext('2d'), claro = '#' + new THREE.Color(color).lerp(new THREE.Color(0xffffff), 0.72).getHexString(), grd = g.createRadialGradient(128, 128, 4, 128, 128, 126);
  grd.addColorStop(0, claro); grd.addColorStop(0.6, cssHex(color)); grd.addColorStop(1, cssHex(color));
  g.fillStyle = grd; g.beginPath(); g.arc(128, 128, 126, 0, TAU); g.fill();
  g.strokeStyle = claro; g.lineCap = 'round'; g.lineWidth = 10; g.globalAlpha = 0.6;
  for (let i = 0; i < 4; i++) { g.beginPath(); for (let k = 0; k <= 40; k++) { const a = i * TAU / 4 + k * 0.09, r = 12 + k * 2.7, x = 128 + Math.cos(a) * r, y = 128 + Math.sin(a) * r; if (k) g.lineTo(x, y); else g.moveTo(x, y); } g.stroke(); }
  t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; SWIRL_TEX.set(color, t); return t;
}

// Portal: puerta redonda de piedra (anillo completo de dovelas sobre una base corta) con la gema de su región arriba.
// color = null lo deja cerrado (gema gris, centro de piedra oscura, sin remolino).
const PORTAL_CY = 1.32, PORTAL_RI = 0.74, PORTAL_RO = 1.06;   // centro del anillo y radios interior y exterior
function buildPortal(color) {
  const root = new THREE.Group();
  root.add(piece(partGeo('portal', () => {
    const b = new Builder(), a = 0x9aa0ad, c = 0x7f8592, N = 24, rm = (PORTAL_RI + PORTAL_RO) / 2, w = 2.05 * PORTAL_RO * Math.tan(Math.PI / N);   // w: las dovelas se tocan por fuera y se pisan por dentro, así el anillo no deja huecos
    for (let i = 0; i < N; i++) { const an = TAU * (i + 0.5) / N; b.add(GEO.box, i % 2 ? a : c, Math.cos(an) * rm, PORTAL_CY + Math.sin(an) * rm, 0, w, PORTAL_RO - PORTAL_RI, i % 2 ? 0.54 : 0.5, 0, 0, an - Math.PI / 2); }   // dovelas, 360°; el grosor alterna para que las caras que se pisan no queden en el mismo plano
    return b.add(GEO.box, 0x5c616d, 0, 0.06, 0, 2.5, 0.12, 1).add(GEO.box, c, 0, 0.29, 0, 1.7, 0.34, 0.8);   // base: zócalo y bloque donde se apoya el anillo
  }), MAT.static));
  if (!color) root.add(piece(partGeo('portal-cerrado', () => new Builder().add(GEO.cyl, 0x2b2f3a, 0, PORTAL_CY, 0, 0.8, 0.3, 0.8, 0, Math.PI / 2)), MAT.static));   // cerrado: el centro es piedra oscura
  for (const z of [0.3, -0.3]) { const g = gem(color); g.position.set(0, PORTAL_CY + PORTAL_RO + 0.06, z); g.scale.setScalar(1.5); root.add(g); }   // una gema por cara, arriba del anillo
  if (color) {   // abierto: remolino de luz del color de su región, con el centro más claro y el borde saturado
    const sw = new THREE.Group(); sw.position.set(0, PORTAL_CY, 0); root.add(sw);
    const mat = (o) => new THREE.MeshBasicMaterial({ map: swirlTex(color), transparent: true, opacity: o, depthWrite: false, side: THREE.DoubleSide });
    const a = new THREE.Mesh(new THREE.CircleGeometry(PORTAL_RI + 0.02, 40), mat(1)), b = new THREE.Mesh(new THREE.CircleGeometry(0.42, 32), mat(0.75));   // el disco llega hasta la piedra
    b.position.z = 0.03; sw.add(a, b);
    const borde = new THREE.Mesh(new THREE.RingGeometry(0.66, 0.78, 48), new THREE.MeshBasicMaterial({ color, side: THREE.DoubleSide })); borde.position.z = 0.04; sw.add(borde);
    root.userData.update = (t) => { a.rotation.z = t * 1.5; b.rotation.z = -t * 2.4; };
  }
  return root;
}

// Fuente de la galería: piedra cálida en vez de blanca, el agua hundida dentro del pretil, la columna central y las 4 gemas.
// El juego usa su propia fuente (fountainGeo en 06c-village.js): esta es solo para las piezas de la muestra.
function fuenteMuestraGeo() {
  return partGeo('fuente-muestra', () => {
    const B = new Builder(), piedra = 0x8f8878, clara = 0xb4ac96, oscura = 0x6b6659;
    B.add(GEO.cyl, oscura, 0, 0.06, 0, 0.96, 0.12, 0.96)                       // zócalo
      .add(GEO.cyl, piedra, 0, 0.2, 0, 0.85, 0.24, 0.85)                        // cuerpo del pretil
      .add(GEO.tor, clara, 0, 0.4, 0, 0.74, 0.74, 0.56, 0, Math.PI / 2)         // el borde de piedra
      .add(GEO.tor, oscura, 0, 0.29, 0, 0.545, 0.545, 0.45, 0, Math.PI / 2);    // la pared interior, en sombra
    // la columna central: base, fuste, collar, cuenco con agua y el surtidor
    B.add(GEO.cyl, piedra, 0, 0.39, 0, 0.24, 0.1, 0.24)
      .add(GEO.cyl, 0xa39b87, 0, 0.62, 0, 0.13, 0.42, 0.13)
      .add(GEO.cyl, oscura, 0, 0.85, 0, 0.17, 0.07, 0.17)
      .add(GEO.cyl, clara, 0, 0.9, 0, 0.3, 0.1, 0.3)
      .add(GEO.cyl, 0x4f9fd0, 0, 0.955, 0, 0.25, 0.02, 0.25)
      .add(GEO.cyl, piedra, 0, 0.97, 0, 0.06, 0.08, 0.06)
      .add(GEO.sph, 0xbfeaff, 0, 1.02, 0, 0.09);
    return B;
  });
}
function buildFuenteCruce(encendidas = ['selva', 'desierto']) {
  const root = new THREE.Group(), g = new THREE.Group(); g.scale.setScalar(1.425); root.add(g);   // como en el juego: el bloque de 3×3 casillas
  const m = new THREE.Mesh(fuenteMuestraGeo(), MAT.static); m.castShadow = m.receiveShadow = true; g.add(m);
  const agua = new THREE.Mesh(new THREE.CylinderGeometry(0.56, 0.56, 0.03, 24), new THREE.MeshStandardMaterial({ color: 0x2f7fb5, roughness: 0.12, metalness: 0.25, envMapIntensity: 0.9 }));
  agua.position.y = 0.325; agua.receiveShadow = true; g.add(agua);
  const chorroMat = new THREE.MeshStandardMaterial({ color: 0xa8dcf2, roughness: 0.25, metalness: 0.1, envMapIntensity: 0.7 });
  const jet = new THREE.Mesh(GEO.cyl, chorroMat); jet.position.set(0, 1.275, 0); jet.scale.set(0.08, 0.55, 0.08); g.add(jet);
  const drops = [0, 1, 2, 3].map(() => { const d = new THREE.Mesh(GEO.sph, chorroMat); d.scale.setScalar(0.065); d.position.set(0, 1.2, 0); g.add(d); return d; });
  root.userData.update = (t) => animateFountain({ jet, drops, x: 0, z: 0 }, t);
  const pos = [[0, -0.74], [0.74, 0], [-0.74, 0], [0, 0.74]];   // norte, este, oeste, sur, en unidades de la pieza
  REGION_ORDER.forEach((n, i) => { const gm = gem(encendidas.includes(n) ? REGION_COLORS[n] : null, 0.9); gm.position.set(pos[i][0], 0.58, pos[i][1]); gm.scale.setScalar(2.2); g.add(gm); });
  return root;
}

// Tablón de encargos: un pedido por región, con el color de su portal.
function buildTablon() {
  return piece(partGeo('tablon', () => {
    const b = new Builder();
    for (const s of [-1, 1]) b.add(GEO.cyl, 0x6b4a2e, s * 0.62, 0.6, 0, 0.07, 1.2, 0.07).add(GEO.cyl, 0x5c3317, s * 0.62, 0.04, 0, 0.15, 0.08, 0.15);
    b.add(GEO.box, 0x8a5a2b, 0, 0.95, 0, 1.4, 0.8, 0.08).add(GEO.box, 0xe0b072, 0, 0.95, 0.02, 1.24, 0.66, 0.1)
      .add(GEO.box, 0x6b4a2e, 0, 1.42, 0, 1.7, 0.1, 0.34).add(GEO.box, 0x7c4a2a, 0, 1.5, 0, 1.5, 0.08, 0.26);   // tejadillo
    REGION_ORDER.forEach((n, i) => { const x = -0.3 + (i % 2) * 0.6, y = 1.1 - Math.floor(i / 2) * 0.32; b.add(GEO.box, 0xfff8e0, x, y, 0.08, 0.44, 0.26, 0.02).add(GEO.sph, REGION_COLORS[n], x, y + 0.09, 0.1, 0.035); });
    return b;
  }), MAT.static);
}

// Mojón de camino: poste de piedra con la banda y la punta del color de su región.
function buildMojon(color) {
  return piece(partGeo('mojon-' + color, () => new Builder()
    .add(GEO.cyl, 0x8a8f9a, 0, 0.06, 0, 0.3, 0.12, 0.3).add(GEO.cyl, 0xa9aeb8, 0, 0.5, 0, 0.2, 0.8, 0.2)
    .add(GEO.cyl, color, 0, 0.72, 0, 0.215, 0.16, 0.215).add(GEO.cone, color, 0, 1.08, 0, 0.24, 0.34, 0.24)), MAT.static);
}

// ============================================================
//  ENEMIGOS DE LAS REGIONES (muestra): cada build devuelve { root, g, eyes, mats } y pose(t, a).
//  t = reloj de la galería; a = { on, t }: on dice si está atacando y t es el reloj del ataque, en segundos.
// ============================================================
const EYE_DARK = 0x1d2430, EYE_WHITE = 0xffffff;
// Cadena de esferas que se afinan: colas, tentáculos y vendas.
function chain(b, col, pts, r0, r1 = r0) { pts.forEach((p, i) => { const r = lerp(r0, r1, i / (pts.length - 1)); b.add(GEO.sph, col, p[0], p[1], p[2], r, r, r); }); return b; }

function buildMono() {   // mono: cuerpo marrón, cara clara, cola enroscada y un coco en la mano; se rasca y mira a los lados, y tira el coco en arco
  const M = enemyMat(), mats = [M], fur = 0x8a5a2b, furD = 0x6b4420, face = 0xf2cfa0, dark = EYE_DARK, white = EYE_WHITE, coco = 0x5c3a1e;
  const root = new THREE.Group(), g = new THREE.Group(); root.add(g);
  g.add(piece(partGeo('mono', () => {
    const b = new Builder().add(GEO.sph, fur, 0, 0.42, 0, 0.25, 0.29, 0.22).add(GEO.sph, face, 0, 0.4, 0.13, 0.16, 0.2, 0.1)
      .add(GEO.cap, furD, -0.13, 0.13, 0.02, 0.075, 0.05, 0.075).add(GEO.cap, furD, 0.13, 0.13, 0.02, 0.075, 0.05, 0.075)
      .add(GEO.sph, face, -0.13, 0.04, 0.09, 0.08, 0.04, 0.12).add(GEO.sph, face, 0.13, 0.04, 0.09, 0.08, 0.04, 0.12)
      .add(GEO.sph, fur, 0, 0.27, -0.2, 0.06);
    for (let i = 0; i < 12; i++) { const an = -Math.PI / 2 + i * 0.6, r = 0.17 - i * 0.009; b.add(GEO.sph, fur, 0, 0.52 + Math.sin(an) * r, -0.36 - Math.cos(an) * r, 0.05 - i * 0.002); }   // cola enroscada
    return b;
  }), M));
  const head = new THREE.Group(); head.position.set(0, 0.78, 0.02); g.add(head);
  head.add(piece(partGeo('monoCabeza', () => new Builder().add(GEO.sph, fur, 0, 0, 0, 0.24, 0.22, 0.22).add(GEO.sph, face, 0, -0.03, 0.15, 0.17, 0.15, 0.1).add(GEO.sph, face, 0, -0.08, 0.23, 0.1, 0.07, 0.07)
    .add(GEO.sph, fur, -0.26, 0, 0, 0.07, 0.09, 0.04).add(GEO.sph, fur, 0.26, 0, 0, 0.07, 0.09, 0.04).add(GEO.sph, face, -0.27, 0, 0.02, 0.04, 0.06, 0.03).add(GEO.sph, face, 0.27, 0, 0.02, 0.04, 0.06, 0.03)), M));
  const eyes = piece(partGeo('monoOjos', () => { const b = new Builder(); for (const s of [-1, 1]) b.add(GEO.sph, white, s * 0.08, 0.03, 0.225, 0.045, 0.05, 0.03).add(GEO.sph, dark, s * 0.08, 0.03, 0.25, 0.025, 0.03, 0.015); return b; }), M);
  head.add(eyes);
  const armG = partGeo('monoBrazo', () => new Builder().add(GEO.cap, fur, 0, -0.16, 0, 0.06, 0.11, 0.06).add(GEO.sph, face, 0, -0.34, 0, 0.07));
  const mkArm = (s) => { const a = new THREE.Group(); a.position.set(s * 0.27, 0.58, 0); a.add(piece(armG, M)); g.add(a); return a; };
  const armL = mkArm(-1), armR = mkArm(1);
  const cocoG = partGeo('coco', () => new Builder().add(GEO.sph, coco, 0, 0, 0, 0.12, 0.13, 0.12).add(GEO.sph, dark, -0.035, 0.05, 0.1, 0.025).add(GEO.sph, dark, 0.035, 0.05, 0.1, 0.025));
  const enMano = piece(cocoG, M, 0, -0.44, 0.04), volando = piece(cocoG, M); volando.visible = false; armR.add(enMano); g.add(volando);
  const pose = (t, a) => {
    const p = a.t % 2;
    g.rotation.z = a.on ? 0 : Math.sin(t * 1.7) * 0.04;
    head.rotation.set(0, a.on ? 0 : Math.sin(t * 1.7) * 0.8, 0);   // en reposo mira a los lados
    armL.rotation.set(a.on ? -0.4 : -2.5 + Math.sin(t * 11) * 0.22, 0, 0.35);   // y se rasca la cabeza
    if (!a.on) { armR.rotation.set(-0.5 + Math.sin(t * 2.3) * 0.1, 0, -0.1); enMano.visible = true; volando.visible = false; return; }
    const wind = clamp(p / 0.35, 0, 1), suelta = clamp((p - 0.35) / 0.2, 0, 1), vuelve = clamp((p - 0.7) / 0.6, 0, 1), s = clamp((p - 0.4) / 0.7, 0, 1);
    armR.rotation.set(lerp(lerp(lerp(-0.5, -2.9, wind), -1.0, suelta), -0.5, vuelve), 0, -0.1);   // brazo atrás, latigazo y vuelta
    enMano.visible = p < 0.4; volando.visible = p >= 0.4;
    volando.position.set(0.3, lerp(0.95, 0.13, s) + 1.1 * s * (1 - s), lerp(0.05, 1.7, s)); volando.rotation.x = s * 7;
  };
  return { root, g, head, armL, armR, enMano, eyes, mats, pose, color: fur };
}

function buildSerpiente() {   // serpiente verde con manchas, enroscada y con lengua: ondula en reposo y se levanta para morder hacia adelante
  const M = enemyMat({ rough: 0.4 }), mats = [M], green = 0x3f9a3a, greenD = 0x2a6b2c, spot = 0xd9c84a, belly = 0xcfe08a, dark = EYE_DARK, tongue = 0xe5484d;
  const root = new THREE.Group(), g = new THREE.Group(); root.add(g);
  g.add(piece(partGeo('serpiente', () => {
    const b = new Builder();
    [[0.42, 0.09], [0.3, 0.22], [0.17, 0.34]].forEach(([r, y], i) => b.add(GEO.tor, i % 2 ? greenD : green, 0, y, 0, r, r, r * 1.2, 0, Math.PI / 2));   // los anillos del cuerpo
    for (let i = 0; i < 9; i++) { const an = i * 0.7; b.add(GEO.sph, spot, Math.sin(an) * 0.44, 0.15, Math.cos(an) * 0.44, 0.05, 0.03, 0.05); }   // manchas
    return b.add(GEO.cone, greenD, 0, 0.08, -0.62, 0.06, 0.2, 0.06, 0, -Math.PI / 2);   // punta de la cola
  }), M));
  const neck = new THREE.Group(); neck.position.set(0, 0.34, 0); g.add(neck);
  neck.add(piece(partGeo('serpCuello', () => new Builder().add(GEO.cap, green, 0, 0.17, 0, 0.075, 0.09, 0.075).add(GEO.sph, belly, 0, 0.17, 0.035, 0.05, 0.14, 0.05)), M));
  const head = new THREE.Group(); head.position.set(0, 0.3, 0.02); neck.add(head);
  head.add(piece(partGeo('serpCabeza', () => new Builder().add(GEO.sph, green, 0, 0.03, 0.06, 0.12, 0.08, 0.16).add(GEO.sph, greenD, 0, 0.09, 0, 0.08, 0.04, 0.1)), M));
  const jaw = piece(partGeo('serpMandibula', () => new Builder().add(GEO.sph, belly, 0, -0.02, 0.08, 0.1, 0.035, 0.14)), M); head.add(jaw);
  const tongueM = piece(partGeo('serpLengua', () => new Builder().add(GEO.box, tongue, 0, 0, 0.1, 0.03, 0.012, 0.2).add(GEO.box, tongue, -0.02, 0, 0.2, 0.02, 0.012, 0.06, 0.5).add(GEO.box, tongue, 0.02, 0, 0.2, 0.02, 0.012, 0.06, -0.5)), M, 0, 0, 0.1);
  head.add(tongueM);
  const eyes = piece(partGeo('serpOjos', () => { const b = new Builder(); for (const s of [-1, 1]) b.add(GEO.sph, 0xffd23c, s * 0.085, 0.07, 0.1, 0.04, 0.045, 0.04).add(GEO.sph, dark, s * 0.095, 0.07, 0.125, 0.018, 0.035, 0.018); return b; }), M);
  head.add(eyes);
  const pose = (t, a) => {
    const p = a.t % 2;
    if (!a.on) {   // ondula
      neck.scale.y = 1; neck.position.z = 0; neck.rotation.set(0.15, Math.sin(t * 1.3) * 0.5, 0);
      head.rotation.y = Math.sin(t * 1.3 + 1) * 0.3; jaw.rotation.x = 0; tongueM.scale.z = 0.5 + Math.max(0, Math.sin(t * 7)) * 0.7; return;
    }
    const up = clamp(p / 0.35, 0, 1), bite = clamp((p - 0.45) / 0.2, 0, 1) * clamp((1.5 - p) / 0.3, 0, 1);   // se levanta y muerde
    neck.scale.y = 1 + up * 0.55; neck.position.z = bite * 0.3; neck.rotation.set(lerp(0.15, -0.3, up) + bite * 1.35, 0, 0);
    head.rotation.y = 0; jaw.rotation.x = bite * 0.75; tongueM.scale.z = 0.5 + bite;
  };
  return { root, g, neck, head, jaw, tongueM, eyes, mats, pose, color: green };
}

function buildEscarabajo() {   // escarabajo de caparazón oscuro y brillante con cuernito: mueve las antenas y, en el ataque, se hace bola y rueda
  const M = enemyMat({ rough: 0.18, metal: 0.45 }), mats = [M], shell = 0x1f2a44, shellL = 0x33456e, horn = 0x101522, leg = 0x151b2b, dark = EYE_DARK;
  const root = new THREE.Group(), g = new THREE.Group(); root.add(g);
  const body = new THREE.Group(); body.position.set(0, 0.3, 0); g.add(body);   // gira alrededor de su centro al rodar
  body.add(piece(partGeo('escarabajo', () => new Builder().add(GEO.sph, shell, 0, 0.02, -0.1, 0.3, 0.24, 0.36).add(GEO.box, shellL, 0, 0.2, -0.1, 0.02, 0.1, 0.6)
    .add(GEO.sph, shellL, 0, -0.02, 0.22, 0.22, 0.17, 0.18).add(GEO.sph, shell, 0, -0.03, 0.36, 0.14, 0.11, 0.12).add(GEO.cone, horn, 0, 0.1, 0.5, 0.05, 0.3, 0.05, 0, 0.9)), M));
  const legs = piece(partGeo('escarabPatas', () => { const b = new Builder(); for (const z of [0.2, 0.02, -0.18]) for (const s of [-1, 1]) b.add(GEO.cap, leg, s * 0.4, -0.1, z, 0.035, 0.12, 0.035, 0, 0, s * 1.1); return b; }), M);
  body.add(legs);
  const antG = partGeo('escarabAntena', () => new Builder().add(GEO.cap, leg, 0, 0.09, 0.03, 0.015, 0.07, 0.015, 0, 0.5).add(GEO.sph, shellL, 0, 0.19, 0.08, 0.03));
  const ants = [-1, 1].map((s) => { const a = new THREE.Group(); a.position.set(s * 0.07, 0.06, 0.4); a.add(piece(antG, M)); body.add(a); return a; });
  const eyes = piece(partGeo('escarabOjos', () => { const b = new Builder(); for (const s of [-1, 1]) b.add(GEO.sph, 0xffd23c, s * 0.1, 0.02, 0.42, 0.035, 0.04, 0.035).add(GEO.sph, dark, s * 0.11, 0.02, 0.445, 0.018, 0.02, 0.015); return b; }), M);
  body.add(eyes);
  const pose = (t, a) => {
    const p = a.t % 2;
    if (!a.on) { body.position.z = 0; body.rotation.x = 0; legs.scale.setScalar(1); ants.forEach((an, i) => { an.scale.setScalar(1); an.rotation.set(Math.sin(t * 5 + i * 2) * 0.3, 0, Math.sin(t * 3.3 + i) * 0.25); }); return; }   // mueve las antenas
    const k = clamp(p / 0.25, 0, 1) * clamp((1.8 - p) / 0.2, 0, 1), z = Math.sin((p - 0.2) * 4) * 0.5 * k;   // se hace bola y rueda hacia adelante y hacia atrás
    legs.scale.setScalar(1 - k * 0.95); ants.forEach((an) => an.scale.setScalar(1 - k * 0.95));
    body.position.z = z; body.rotation.x = z / 0.27;
  };
  return { root, g, body, legs, ants, eyes, mats, pose, color: shell };
}

function buildMomia() {   // momia de vendas claras con franjas, ojos que brillan y brazos adelante: se tambalea y, en el ataque, se desarma en vendas y se rearma
  const M = enemyMat({ rough: 0.7 }), mats = [M], band = 0xe9e1c9, bandD = 0xb3a57f, dark = 0x24242e, glow = 0x9dff5a;
  const root = new THREE.Group(), g = new THREE.Group(); root.add(g);
  const parts = [];
  const add = (key, build, x, y, z, dx, dy, dz) => { const p = piece(partGeo(key, build), M, x, y, z); g.add(p); parts.push({ p, x, y, z, dx, dy, dz }); return p; };
  const franjas = (b, rx, rz, h, n) => { for (let i = 0; i < n; i++) b.add(GEO.cyl, bandD, 0, -h / 2 + (i + 0.5) * h / n, 0, rx * 1.08, h / n * 0.4, rz * 1.08); return b; };
  add('momiaTorso', () => franjas(new Builder().add(GEO.cyl, band, 0, 0, 0, 0.2, 0.46, 0.15).add(GEO.sph, band, 0, 0.23, 0, 0.2, 0.1, 0.15), 0.2, 0.15, 0.46, 4), 0, 0.64, 0, 0, 0.1, -0.5);
  const pierna = () => franjas(new Builder().add(GEO.cyl, band, 0, 0, 0, 0.08, 0.42, 0.08).add(GEO.box, bandD, 0, -0.2, 0.05, 0.13, 0.06, 0.2), 0.08, 0.08, 0.4, 3);
  add('momiaPierna', pierna, -0.11, 0.21, 0, -0.3, -0.05, -0.2); add('momiaPierna', pierna, 0.11, 0.21, 0, 0.3, -0.05, -0.2);
  const head = add('momiaCabeza', () => new Builder().add(GEO.sph, band, 0, 0, 0, 0.19, 0.2, 0.19).add(GEO.box, dark, 0, 0.02, 0.15, 0.27, 0.1, 0.1).add(GEO.tor, bandD, 0, 0.11, 0, 0.17, 0.18, 0.14, 0, Math.PI / 2), 0, 1.06, 0, 0, 0.5, 0.25);
  const eyeMat = new THREE.MeshStandardMaterial({ color: glow, emissive: glow, emissiveIntensity: 1.6, roughness: 0.5 }); mats.push(eyeMat);
  const eyes = new THREE.Mesh(partGeo('momiaOjos', () => { const b = new Builder(); for (const s of [-1, 1]) b.add(GEO.sph, EYE_WHITE, s * 0.065, 0, 0, 0.04, 0.035, 0.02); return b; }), eyeMat, 0, 0.02, 0.2);
  head.add(eyes);
  const brazo = () => { const b = new Builder().add(GEO.cyl, band, 0, 0, 0.2, 0.07, 0.4, 0.07, 0, Math.PI / 2).add(GEO.sph, band, 0, 0, 0.42, 0.075);
    for (const z of [0.08, 0.2, 0.32]) b.add(GEO.cyl, bandD, 0, 0, z, 0.076, 0.05, 0.076, 0, Math.PI / 2); return b; };
  const armL = add('momiaBrazo', brazo, -0.25, 0.84, 0.02, -0.5, 0.2, 0.3), armR = add('momiaBrazo', brazo, 0.25, 0.84, 0.02, 0.5, 0.2, 0.3);
  [[-0.14, 0.5, 0.16, -0.3, 0, 0.5], [0.16, 0.36, 0.14, 0.35, -0.1, 0.45], [0, 0.75, -0.16, 0, 0.3, -0.5], [-0.24, 0.84, 0.3, -0.4, 0.35, 0.4]].forEach(([x, y, z, dx, dy, dz], i) =>
    add('momiaVenda' + i, () => new Builder().add(GEO.box, i % 2 ? bandD : band, 0, 0, 0, 0.09, 0.26, 0.02, 0, 0, 0.2), x, y, z, dx, dy, dz));   // vendas sueltas
  const pose = (t, a) => {
    const p = a.t % 2, e = a.on ? clamp(p / 0.5, 0, 1) * clamp((1.8 - p) / 0.5, 0, 1) : 0;   // cuánto se desarmó
    g.rotation.set(a.on ? 0 : Math.sin(t * 1.8 + 1) * 0.05, 0, a.on ? 0 : Math.sin(t * 1.8) * 0.13);   // en reposo se tambalea
    parts.forEach((q, i) => { q.p.position.set(q.x + q.dx * e, q.y + q.dy * e, q.z + q.dz * e); q.p.rotation.set(e * (i + 1) * 0.5, e * (i % 3) * 0.9, e * (i % 2 ? 1.2 : -0.8)); });
    if (!a.on) { armL.rotation.x += Math.sin(t * 2.2) * 0.15; armR.rotation.x += Math.sin(t * 2.2 + 1.3) * 0.15; }
  };
  return { root, g, parts, armL, armR, eyes, mats, pose, color: band };
}

function buildPinguino() {   // pingüino negro y blanco con pico naranja: se balancea y, en el ataque, se echa panza abajo y se desliza
  const M = enemyMat({ rough: 0.4 }), mats = [M], black = 0x23283a, white = EYE_WHITE, beak = 0xff9a2e, dark = EYE_DARK;
  const root = new THREE.Group(), g = new THREE.Group(); root.add(g);
  g.add(piece(partGeo('pinguino', () => new Builder().add(GEO.sph, black, 0, 0.42, -0.02, 0.25, 0.36, 0.24).add(GEO.sph, white, 0, 0.38, 0.07, 0.19, 0.3, 0.19)
    .add(GEO.sph, black, 0, 0.82, 0.02, 0.2, 0.19, 0.19).add(GEO.sph, white, 0, 0.8, 0.09, 0.13, 0.13, 0.12).add(GEO.cone, beak, 0, 0.78, 0.26, 0.055, 0.16, 0.055, 0, Math.PI / 2)
    .add(GEO.sph, beak, -0.11, 0.04, 0.1, 0.09, 0.04, 0.13).add(GEO.sph, beak, 0.11, 0.04, 0.1, 0.09, 0.04, 0.13)), M));
  const wingG = partGeo('pinguAla', () => new Builder().add(GEO.sph, black, 0, -0.2, 0, 0.05, 0.24, 0.12));
  const wings = [-1, 1].map((s) => { const w = new THREE.Group(); w.position.set(s * 0.24, 0.6, 0); w.add(piece(wingG, M)); g.add(w); return w; });
  const eyes = piece(partGeo('pinguOjos', () => { const b = new Builder(); for (const s of [-1, 1]) b.add(GEO.sph, dark, s * 0.08, 0, 0, 0.03, 0.035, 0.02); return b; }), M, 0, 0.84, 0.19);
  g.add(eyes);
  const pose = (t, a) => {
    const p = a.t % 2, k = a.on ? clamp(p / 0.2, 0, 1) : 0;
    g.rotation.set(k * Math.PI / 2, 0, a.on ? 0 : Math.sin(t * 2) * 0.14);   // en reposo se balancea
    g.position.set(0, k * 0.26, a.on ? -0.55 + p * 0.6 : 0);
    wings.forEach((w, i) => w.rotation.set(0, 0, (i ? 1 : -1) * (0.25 + (a.on ? 0.65 : Math.sin(t * 2 + 1) * 0.1))));
  };
  return { root, g, eyes, mats, pose, color: black };
}

function buildLobo() {   // lobo de las nieves: gris claro, orejas paradas y hocico largo; respira y mueve la cola, y en el ataque salta hacia adelante
  const M = enemyMat({ rough: 0.6 }), mats = [M], fur = 0xd9dee6, furD = 0xaab2c0, belly = 0xf5f7fa, dark = EYE_DARK, nose = 0x2a2f3a, eyeC = 0x4dabf7;
  const root = new THREE.Group(), g = new THREE.Group(); root.add(g);
  g.add(piece(partGeo('lobo', () => new Builder().add(GEO.sph, fur, 0, 0.5, -0.08, 0.22, 0.22, 0.42).add(GEO.sph, furD, 0, 0.62, 0.14, 0.19, 0.16, 0.2)
    .add(GEO.sph, belly, 0, 0.42, 0.1, 0.17, 0.16, 0.3).add(GEO.sph, fur, 0, 0.5, -0.42, 0.17, 0.17, 0.17)), M));
  const head = new THREE.Group(); head.position.set(0, 0.66, 0.36); g.add(head);
  head.add(piece(partGeo('loboCabeza', () => { const b = new Builder().add(GEO.sph, fur, 0, 0, 0, 0.19, 0.18, 0.19).add(GEO.sph, belly, 0, -0.06, 0.16, 0.11, 0.09, 0.13)
    .add(GEO.sph, furD, 0, -0.03, 0.3, 0.08, 0.07, 0.14).add(GEO.sph, nose, 0, -0.01, 0.44, 0.04, 0.035, 0.035);   // hocico largo
    for (const s of [-1, 1]) b.add(GEO.cone, furD, s * 0.12, 0.24, -0.04, 0.07, 0.22, 0.05, 0, 0, -s * 0.2);   // orejas paradas
    return b; }), M));
  const eyes = piece(partGeo('loboOjos', () => { const b = new Builder(); for (const s of [-1, 1]) b.add(GEO.sph, eyeC, s * 0.09, 0.04, 0.15, 0.035, 0.035, 0.03).add(GEO.sph, dark, s * 0.09, 0.04, 0.175, 0.018, 0.02, 0.012); return b; }), M);
  head.add(eyes);
  const tail = new THREE.Group(); tail.position.set(0, 0.56, -0.52); g.add(tail);
  tail.add(piece(partGeo('loboCola', () => new Builder().add(GEO.cap, fur, 0, 0, -0.16, 0.07, 0.14, 0.07, 0, -1.07).add(GEO.sph, belly, 0, 0.07, -0.29, 0.06)), M));
  const legG = partGeo('loboPata', () => new Builder().add(GEO.cap, fur, 0, -0.13, 0, 0.055, 0.09, 0.055).add(GEO.sph, furD, 0, -0.27, 0.03, 0.06, 0.04, 0.08));
  const legs = []; for (const z of [0.2, -0.34]) for (const s of [-1, 1]) { const l = piece(legG, M, s * 0.14, 0.3, z); g.add(l); legs.push(l); }   // delanteras, traseras
  const pose = (t, a) => {
    const p = a.t % 2;
    tail.rotation.y = a.on ? 0 : Math.sin(t * 6) * 0.5; head.rotation.x = a.on ? 0.2 : Math.sin(t * 2.4) * 0.06;
    if (!a.on) { g.position.set(0, 0, 0); g.rotation.set(0, 0, 0); g.scale.set(1, 1 + Math.sin(t * 2.4) * 0.03, 1); legs.forEach((l) => l.rotation.x = 0); return; }   // respira
    const j = Math.sin(Math.PI * clamp(p / 1.6, 0, 1)), v = Math.sin(Math.PI * clamp((p - 0.2) / 0.6, 0, 1));   // ida y vuelta, y vuelo
    g.scale.set(1, 1, 1); g.position.set(0, 0.55 * v, 0.7 * j); g.rotation.x = -0.35 * Math.cos(Math.PI * clamp((p - 0.2) / 0.6, 0, 1));
    legs.forEach((l, i) => l.rotation.x = (i < 2 ? -1 : 1) * 0.9 * v);
  };
  return { root, g, eyes, mats, pose, color: fur };
}

function buildGaviota() {   // gaviota blanca con alas grises y pico amarillo: aletea suspendida y, en el ataque, cae en picada
  const M = enemyMat({ rough: 0.5 }), mats = [M], white = EYE_WHITE, gray = 0xaab4c4, grayD = 0x6b7486, beak = 0xffc933, dark = EYE_DARK, feet = 0xff9a2e;
  const root = new THREE.Group(), g = new THREE.Group(); root.add(g);
  g.add(piece(partGeo('gaviota', () => new Builder().add(GEO.sph, white, 0, 0, 0, 0.17, 0.16, 0.3).add(GEO.sph, white, 0, 0.12, 0.24, 0.13, 0.13, 0.13)
    .add(GEO.cone, beak, 0, 0.1, 0.4, 0.04, 0.16, 0.04, 0, Math.PI / 2).add(GEO.cone, gray, 0, 0.02, -0.34, 0.11, 0.22, 0.05, 0, -Math.PI / 2)
    .add(GEO.sph, feet, -0.06, -0.16, -0.05, 0.03, 0.03, 0.06).add(GEO.sph, feet, 0.06, -0.16, -0.05, 0.03, 0.03, 0.06)), M));
  const wingG = partGeo('gaviotaAla', () => new Builder().add(GEO.sph, gray, 0.32, 0, 0, 0.36, 0.03, 0.16).add(GEO.sph, grayD, 0.62, 0, -0.02, 0.16, 0.025, 0.11));   // ala derecha, desde el hombro
  const wings = [-1, 1].map((s) => { const w = new THREE.Group(); w.position.set(s * 0.12, 0.05, 0.02); const m = piece(wingG, M); m.scale.x = s; w.add(m); g.add(w); return w; });
  const eyes = piece(partGeo('gaviotaOjos', () => { const b = new Builder(); for (const s of [-1, 1]) b.add(GEO.sph, dark, s * 0.08, 0.15, 0.32, 0.025, 0.03, 0.02); return b; }), M);
  g.add(eyes);
  const pose = (t, a) => {
    const p = a.t % 2;
    if (!a.on) { g.position.set(0, 0.7 + Math.sin(t * 2) * 0.06, 0); g.rotation.x = 0; wings.forEach((w, i) => w.rotation.set(0, 0, (i ? 1 : -1) * (0.1 + Math.sin(t * 9) * 0.55))); return; }   // aletea suspendida
    const j = clamp(p / 0.6, 0, 1) * clamp((1.9 - p) / 0.6, 0, 1);   // picada y recuperación
    g.position.set(0, lerp(0.7, 0.25, j), lerp(0, 0.9, j)); g.rotation.x = 0.95 * j;
    wings.forEach((w, i) => w.rotation.set(0, (i ? 1 : -1) * 0.9 * j, (i ? 1 : -1) * (0.1 + 0.5 * j)));
  };
  return { root, g, eyes, mats, pose, color: white };
}

function buildPulpo() {   // pulpo violeta de ocho tentáculos y ojos grandes: los tentáculos ondulan y, en el ataque, escupe una nube de tinta
  const M = enemyMat({ rough: 0.35 }), mats = [M], skin = 0x8a3fa8, skinD = 0x6a2d86, skinL = 0xb46fd0, white = EYE_WHITE, dark = EYE_DARK, ink = 0x1a1426;
  const root = new THREE.Group(), g = new THREE.Group(); root.add(g);
  g.add(piece(partGeo('pulpo', () => new Builder().add(GEO.sph, skin, 0, 0.72, -0.03, 0.34, 0.4, 0.34).add(GEO.sph, skinL, 0, 0.9, 0.05, 0.2, 0.16, 0.2)), M));
  const eyes = piece(partGeo('pulpoOjos', () => { const b = new Builder(); for (const s of [-1, 1]) b.add(GEO.sph, white, s * 0.15, 0, 0, 0.1, 0.11, 0.07).add(GEO.sph, dark, s * 0.15, 0, 0.05, 0.05, 0.06, 0.03); return b; }), M, 0, 0.66, 0.28);
  g.add(eyes);
  const tentG = partGeo('pulpoTentaculo', () => { const pts = []; for (let i = 0; i < 7; i++) { const u = i / 6; pts.push([0.2 + u * 0.5, 0.42 - Math.sin(u * 2.2) * 0.38 + u * 0.1, 0]); } return chain(new Builder(), skinD, pts, 0.085, 0.03); });
  const tents = []; for (let i = 0; i < 8; i++) { const o = new THREE.Group(); o.rotation.y = i * TAU / 8; const m = piece(tentG, M); o.add(m); g.add(o); tents.push(m); }
  const inkM = new THREE.MeshStandardMaterial({ color: ink, roughness: 0.9, transparent: true, opacity: 0.85 }); mats.push(inkM);
  const inkMesh = new THREE.Mesh(partGeo('pulpoTinta', () => { const b = new Builder(); for (const [x, y, z, r] of [[0, 0, 0, 0.16], [0.12, 0.06, 0.05, 0.11], [-0.12, 0.04, 0.06, 0.12], [0.03, -0.08, 0.12, 0.1], [0, 0.1, 0.14, 0.09]]) b.add(GEO.sph, ink, x, y, z, r); return b; }), inkM);
  inkMesh.visible = false; g.add(inkMesh);
  const pose = (t, a) => {
    const p = a.t % 2, s = a.on ? clamp((p - 0.3) / 1.0, 0, 1) : 0;
    g.position.y = Math.sin(t * 1.6) * 0.03;
    tents.forEach((m, i) => m.rotation.z = a.on ? 0.25 * Math.sin(Math.PI * clamp(p / 0.5, 0, 1)) + Math.sin(t * 6 + i) * 0.05 : Math.sin(t * 2.2 + i * 0.8) * 0.16);   // ondulan
    inkMesh.visible = a.on && p > 0.3; inkMesh.position.set(0, 0.5, 0.35 + s * 1.4); inkMesh.scale.setScalar(0.4 + s * 1.3); inkM.opacity = 0.85 * (1 - clamp((p - 1.3) / 0.6, 0, 1));
  };
  return { root, g, eyes, mats, pose, color: skin };
}
// ============================================================
//  JEFES DE LAS REGIONES (muestra): como los enemigos, devuelven { root, g, eyes, mats, pose }, del tamaño del Rey sapo.
// ============================================================

function buildEscorpion() {   // escorpión de arena y ocre: pinzas grandes, ocho patas y cola en arco con aguijón; en el ataque clava la cola en el piso y queda trabado, y el anillo del piso marca dónde va a salir cuando se entierra
  const M = enemyMat({ rough: 0.45 }), mats = [M], arena = 0xdcb46a, ocre = 0xb5742a, sting = 0x3a2414, dark = EYE_DARK, white = EYE_WHITE;
  const root = new THREE.Group(), g = new THREE.Group(); root.add(g);
  g.add(piece(partGeo('escorpion', () => {
    const b = new Builder().add(GEO.sph, arena, 0, 0.52, -0.6, 0.62, 0.36, 0.75).add(GEO.sph, ocre, 0, 0.48, 0.15, 0.52, 0.3, 0.45);   // abdomen y cabeza
    for (let i = 0; i < 4; i++) { const z = -1.05 + i * 0.28, k = Math.sqrt(Math.max(0.15, 1 - ((z + 0.6) / 0.75) ** 2)); b.add(GEO.tor, ocre, 0, 0.52, z, 0.6 * k, 0.35 * k, 0.3); }   // franjas del abdomen
    return b;
  }), M));
  const eyes = piece(partGeo('escorpOjos', () => { const b = new Builder(); for (const s of [-1, 1]) b.add(GEO.sph, dark, s * 0.17, 0.7, 0.42, 0.06).add(GEO.sph, white, s * 0.18, 0.73, 0.46, 0.025); return b; }), M);
  g.add(eyes);
  const legG = partGeo('escorpPata', () => new Builder().add(GEO.cap, ocre, 0.8, 0.5, 0, 0.07, 0.2, 0.07, 0, 0, -1.22).add(GEO.cap, arena, 1.18, 0.31, 0, 0.06, 0.24, 0.06, 0, 0, Math.PI + 0.42));   // pata derecha, desde la cadera
  const legs = [[0.2, 0.45], [0, 0.15], [-0.25, -0.15], [-0.5, -0.45]].flatMap(([z, sw]) => [-1, 1].map((s) => { const o = new THREE.Group(); o.position.z = z; o.rotation.y = -s * sw; const m = piece(legG, M); m.scale.x = s; o.add(m); g.add(o); return o; }));
  const clawG = partGeo('escorpPinza', () => new Builder().add(GEO.cap, ocre, 0.1, 0, 0.22, 0.1, 0.12, 0.1, 0, Math.PI / 2).add(GEO.sph, arena, 0.2, 0.02, 0.56, 0.28, 0.18, 0.3).add(GEO.cone, ocre, 0.32, 0.02, 0.9, 0.12, 0.44, 0.12, 0, Math.PI / 2, -0.28));
  const fingerG = partGeo('escorpDedo', () => new Builder().add(GEO.cone, ocre, 0, 0, 0.2, 0.11, 0.42, 0.11, 0, Math.PI / 2));
  const claws = [-1, 1].map((s) => { const o = new THREE.Group(); o.position.set(s * 0.45, 0.45, 0.45); o.scale.x = s; const h = new THREE.Group(); h.position.set(0.1, 0.02, 0.78); h.add(piece(fingerG, M)); o.add(piece(clawG, M), h); g.add(o); return { o, h, s }; });
  const seg = (key, r, len) => partGeo(key, () => { const b = new Builder(); for (let i = 0; i < 3; i++) b.add(GEO.sph, i % 2 ? ocre : arena, 0, len * (i + 0.5) / 3, 0, r - i * 0.02); return b; });
  const tA = new THREE.Group(), tB = new THREE.Group(), tC = new THREE.Group(); tA.position.set(0, 0.62, -1.15); tB.position.y = 0.9; tC.position.y = 0.9; g.add(tA); tA.add(tB); tB.add(tC);   // cola en tres tramos, cada uno gira sobre el anterior
  tA.add(piece(seg('escorpColaA', 0.24, 0.9), M)); tB.add(piece(seg('escorpColaB', 0.19, 0.9), M));
  tC.add(piece(partGeo('escorpAguijon', () => new Builder().add(GEO.sph, arena, 0, 0.15, 0, 0.16).add(GEO.sph, ocre, 0, 0.42, 0, 0.15).add(GEO.sph, sting, 0, 0.68, 0.02, 0.19, 0.19, 0.22).add(GEO.cone, sting, 0, 0.95, 0.14, 0.09, 0.42, 0.09, 0, 0.55)), M));
  const ring = new THREE.Mesh(new THREE.RingGeometry(0.36, 0.48, 40), new THREE.MeshBasicMaterial({ color: 0xff5a2e, transparent: true, opacity: 0.9, depthWrite: false, side: THREE.DoubleSide }));
  ring.rotation.x = -Math.PI / 2; ring.position.set(0, 0.02, 1.4); ring.visible = false; root.add(ring);   // anillo de aviso en el piso
  const pose = (t, a) => {
    const w = a.on ? clamp(a.t / 0.2, 0, 1) : 0, s = a.on ? clamp((a.t - 0.25) / 0.18, 0, 1) : 0;   // levanta la cola y la clava
    const ang = (r, up, dn) => lerp(lerp(r, up, w), dn, s);
    tA.rotation.x = ang(-0.4, -0.75, 1.2) + (a.on ? 0 : Math.sin(t * 1.6) * 0.06); tB.rotation.x = ang(0.95, 0.75, 0.3); tC.rotation.x = ang(1.3, 1.2, 1.4);
    claws.forEach(({ o, h, s: sd }, i) => { o.rotation.y = sd * (a.on ? lerp(0.3, 0.6, s) : 0.3 + Math.sin(t * 2.2 + i * 2) * 0.08); h.rotation.y = a.on ? -0.08 : -0.3 - Math.max(0, Math.sin(t * 2.2 + i * 2)) * 0.4; });
    ring.visible = a.on; ring.scale.setScalar(lerp(0.3, 1, clamp(a.t / 0.45, 0, 1)));
  };
  return { root, g, tA, tB, tC, claws, ring, eyes, mats, pose, color: arena };
}

function buildOso() {   // oso polar corpulento, en cuatro patas; en el ataque se para en dos patas y da un pisotón. Al lado cuelga una estalactita de hielo con su sombra redonda en el piso
  const M = enemyMat({ rough: 0.7 }), mats = [M], fur = 0xf3f5f8, shade = 0xc7d0dc, dark = 0x2a2f3a, pad = 0x8d95a3;
  const root = new THREE.Group(), pv = new THREE.Group(), g = new THREE.Group(); root.add(pv); pv.add(g);
  pv.position.set(0, 0, -0.8); g.position.set(0, 0, 0.8);   // el pivote está en las patas traseras: al girar pv el oso se para
  g.add(piece(partGeo('oso', () => new Builder().add(GEO.sph, fur, 0, 1.0, -0.1, 0.78, 0.68, 1.1).add(GEO.sph, fur, 0, 1.25, 0.5, 0.6, 0.5, 0.55).add(GEO.sph, fur, 0, 1.12, -1.2, 0.15)), M));
  const head = new THREE.Group(); head.position.set(0, 1.2, 1.05); g.add(head);
  head.add(piece(partGeo('osoCabeza', () => { const b = new Builder().add(GEO.sph, fur, 0, 0, 0.1, 0.42, 0.4, 0.42).add(GEO.sph, shade, 0, -0.12, 0.5, 0.2, 0.17, 0.22).add(GEO.sph, dark, 0, -0.06, 0.71, 0.075, 0.06, 0.06);
    for (const s of [-1, 1]) b.add(GEO.sph, fur, s * 0.3, 0.33, 0.02, 0.13, 0.13, 0.08).add(GEO.sph, pad, s * 0.3, 0.33, 0.07, 0.07, 0.07, 0.04);
    return b; }), M));
  const eyes = piece(partGeo('osoOjos', () => { const b = new Builder(); for (const s of [-1, 1]) b.add(GEO.sph, dark, s * 0.17, 0.08, 0.45, 0.05, 0.055, 0.035); return b; }), M);
  head.add(eyes);
  const legG = partGeo('osoPata', () => { const b = new Builder().add(GEO.cap, fur, 0, -0.3, 0, 0.25, 0.18, 0.25).add(GEO.sph, shade, 0, -0.7, 0.1, 0.27, 0.15, 0.33);
    for (const x of [-0.12, 0, 0.12]) b.add(GEO.cone, dark, x, -0.78, 0.42, 0.04, 0.14, 0.04, 0, Math.PI / 2); return b; });
  const legs = [[0.55, 0.48], [0.55, -0.48], [-0.75, 0.5], [-0.75, -0.5]].map(([z, x]) => { const l = new THREE.Group(); l.position.set(x, 0.85, z); l.add(piece(legG, M)); g.add(l); return l; });   // delanteras, traseras
  const ice = piece(partGeo('osoEstalactita', () => new Builder().add(GEO.cone, 0xbfe9ff, 0, 2.0, 0, 0.3, 1.1, 0.3, 0, Math.PI).add(GEO.cone, 0xe6f7ff, 0.14, 2.3, 0.1, 0.13, 0.5, 0.13, 0, Math.PI).add(GEO.cyl, 0x8fd8ff, 0, 2.58, 0, 0.46, 0.1, 0.46)), M, 1.4, 0, 0.3);
  ice.castShadow = false; root.add(ice);   // su sombra es el círculo del piso, no la del sol
  const sh = new THREE.Mesh(BAT_SHADOW_GEO, BAT_SHADOW_MAT); sh.rotation.x = -Math.PI / 2; sh.scale.setScalar(1.3); sh.position.set(1.4, 0.012, 0.3); root.add(sh);
  const ringM = new THREE.MeshBasicMaterial({ color: 0xdff4ff, transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide });
  const ring = new THREE.Mesh(new THREE.RingGeometry(0.5, 0.62, 40), ringM); ring.rotation.x = -Math.PI / 2; ring.position.set(0, 0.02, 0.6); ring.visible = false; root.add(ring);   // la onda del pisotón
  const pose = (t, a) => {
    const p = a.t % 3, up = a.on ? clamp(p / 0.5, 0, 1) : 0, rise = up * up * (3 - 2 * up) * clamp((1.8 - p) / 0.2, 0, 1);   // se para, aguanta y baja de golpe
    pv.rotation.x = -0.85 * rise; legs.forEach((l, i) => l.rotation.x = (i < 2 ? -1.25 : 0.85) * rise);
    head.rotation.x = a.on ? 0.5 * rise : Math.sin(t * 1.4) * 0.06; g.scale.y = a.on ? 1 : 1 + Math.sin(t * 1.8) * 0.015;
    const k = a.on ? clamp((p - 1.8) / 0.9, 0, 1) : 0; ring.visible = k > 0 && k < 1; ring.scale.setScalar(0.6 + k * 1.3); ringM.opacity = 0.9 * (1 - k);
  };
  return { root, g, eyes, mats, pose, ice, sh, color: fur };
}

function buildCangrejo() {   // cangrejo rojo coral: caparazón ancho, seis patas, ojos en pedúnculos y dos pinzas enormes al frente; en el ataque cierra las pinzas y se cubre de frente
  const M = enemyMat({ rough: 0.35 }), mats = [M], coral = 0xe8553d, coralD = 0xb5382a, coralL = 0xff8f6e, belly = 0xf7d9c4, dark = EYE_DARK, white = EYE_WHITE;
  const root = new THREE.Group(), g = new THREE.Group(); root.add(g);
  g.add(piece(partGeo('cangrejo', () => new Builder().add(GEO.sph, coral, 0, 0.62, -0.1, 1.15, 0.5, 0.78).add(GEO.sph, belly, 0, 0.48, 0.02, 1.0, 0.34, 0.66)
    .add(GEO.sph, coralL, -0.45, 1.02, -0.25, 0.22, 0.1, 0.2).add(GEO.sph, coralL, 0.4, 1.04, -0.1, 0.26, 0.1, 0.22).add(GEO.sph, coralL, 0.05, 1.0, -0.5, 0.2, 0.09, 0.18)
    .add(GEO.cap, coral, -0.28, 1.12, 0.5, 0.06, 0.12, 0.06).add(GEO.cap, coral, 0.28, 1.12, 0.5, 0.06, 0.12, 0.06)), M));   // caparazón ancho con bultos y los pedúnculos
  const eyes = piece(partGeo('cangrejoOjos', () => { const b = new Builder(); for (const s of [-1, 1]) b.add(GEO.sph, white, s * 0.28, 1.33, 0.52, 0.13).add(GEO.sph, dark, s * 0.28, 1.35, 0.63, 0.06, 0.07, 0.04); return b; }), M);
  g.add(eyes);
  const legG = partGeo('cangrejoPata', () => new Builder().add(GEO.cap, coralD, 0.3, 0.12, 0, 0.09, 0.2, 0.09, 0, 0, -1.19).add(GEO.cap, coral, 0.66, -0.12, 0, 0.07, 0.3, 0.07, 0, 0, Math.PI + 0.25));
  const legs = [[0.3, 0.4], [-0.05, 0], [-0.4, -0.4]].flatMap(([z, sw]) => [-1, 1].map((s) => { const o = new THREE.Group(); o.position.set(s * 0.9, 0.5, z); o.rotation.y = -s * sw; const m = piece(legG, M); m.scale.x = s; o.add(m); g.add(o); return o; }));
  const clawG = partGeo('cangrejoPinza', () => new Builder().add(GEO.cap, coralD, 0.08, 0, 0.22, 0.15, 0.12, 0.15, 0, Math.PI / 2).add(GEO.sph, coral, 0.1, 0.06, 0.66, 0.42, 0.3, 0.38).add(GEO.cone, coral, 0.36, 0.06, 1.14, 0.2, 0.56, 0.2, 0, Math.PI / 2, -0.2));
  const fingerG = partGeo('cangrejoDedo', () => new Builder().add(GEO.cone, coralD, 0, 0, 0.26, 0.2, 0.54, 0.2, 0, Math.PI / 2));
  const claws = [-1, 1].map((s) => { const o = new THREE.Group(); o.position.set(s * 0.8, 0.62, 0.3); o.scale.x = s; const h = new THREE.Group(); h.position.set(0.02, 0.06, 0.94); h.add(piece(fingerG, M)); o.add(piece(clawG, M), h); g.add(o); return { o, h, s }; });
  g.position.z = -0.35;
  const pose = (t, a) => {
    const k0 = a.on ? clamp(a.t / 0.35, 0, 1) : 0, k = k0 * k0 * (3 - 2 * k0);   // cierra las pinzas y se cubre
    claws.forEach(({ o, h, s }, i) => { o.position.x = s * lerp(0.8, 0.4, k); o.rotation.set(-0.2 * k, s * lerp(0.3, -0.3, k) + (a.on ? 0 : Math.sin(t * 1.5 + i * 2) * 0.06), 0); h.rotation.y = lerp(-0.55, 0, k) - (a.on ? 0 : Math.max(0, Math.sin(t * 1.5 + i * 2)) * 0.25); });
    legs.forEach((l, i) => l.rotation.z = a.on ? 0 : Math.sin(t * 4 + i) * 0.05);
  };
  return { root, g, eyes, mats, pose, color: coral };
}

// ============================================================
//  PERSONAJES DE LOS PORTALES (muestra): buildPerson y un accesorio aparte que los distingue.
// ============================================================
function buildTula() {   // Tula, exploradora de la selva: sombrero de explorador, pañuelo verde y mochila
  const p = buildPerson({ top: 0xc9a36a, bottom: 0x4a5a3a, acc: 0x3f8f4a, hair: 0x3b2416, skin: 0xc98f62, pack: true }), M = p.mats[0];
  p.head.add(piece(partGeo('tulaSombrero', () => new Builder().add(GEO.cyl, 0xdcc48e, 0, 0.15, 0, 0.4, 0.035, 0.4).add(GEO.hemi, 0xdcc48e, 0, 0.16, 0, 0.28, 0.25, 0.28).add(GEO.cyl, 0x3f8f4a, 0, 0.2, 0, 0.288, 0.05, 0.288)), M));
  p.body.add(piece(partGeo('tulaPanuelo', () => new Builder().add(GEO.tor, 0x3f8f4a, 0, 0.65, 0, 0.17, 0.17, 0.2, 0, Math.PI / 2).add(GEO.cone, 0x3f8f4a, 0, 0.56, 0.17, 0.1, 0.16, 0.04, 0, Math.PI)), M));
  return p;
}
function buildKadir() {   // Kadir, mercader nómade del desierto: túnica, turbante y un fardo a la espalda
  const p = buildPerson({ robe: true, top: 0xe9dcc0, acc: 0xc0392b, hair: 0x2a1c12, skin: 0xb97a4e }), M = p.mats[0];
  p.head.add(piece(partGeo('kadirTurbante', () => new Builder().add(GEO.sph, 0xf6eedc, 0, 0.2, -0.03, 0.34, 0.22, 0.34).add(GEO.tor, 0xe2cfa2, 0, 0.16, -0.03, 0.3, 0.3, 0.42, 0, Math.PI / 2).add(GEO.sph, 0xc0392b, 0, 0.27, 0.27, 0.05).add(GEO.box, 0xf6eedc, 0.16, -0.06, -0.3, 0.12, 0.36, 0.04)), M));
  p.body.add(piece(partGeo('kadirFardo', () => new Builder().add(GEO.cyl, 0xa8743a, 0, 0.6, -0.3, 0.15, 0.56, 0.15, 0, 0, Math.PI / 2).add(GEO.cyl, 0xc0392b, -0.16, 0.6, -0.3, 0.158, 0.06, 0.158, 0, 0, Math.PI / 2).add(GEO.cyl, 0xc0392b, 0.16, 0.6, -0.3, 0.158, 0.06, 0.158, 0, 0, Math.PI / 2).add(GEO.sph, 0x8a5a2b, 0.42, 0.17, 0.12, 0.19, 0.17, 0.19).add(GEO.cyl, 0xc0392b, 0.42, 0.34, 0.12, 0.06, 0.05, 0.06)), M));
  return p;
}
function buildIvo() {   // Ivo, pastor de la nieve: abrigo grueso con cuello de piel, gorro con pompón y un cayado
  const p = buildPerson({ top: 0x8a6a4a, bottom: 0x4a4038, acc: 0xf1ede4, hair: 0x6b4a2e, skin: 0xf2c9a0 }), M = p.mats[0];
  p.body.add(piece(partGeo('ivoAbrigo', () => new Builder().add(GEO.cap, 0x8a6a4a, 0, 0.42, 0, 0.27, 0.1, 0.24).add(GEO.tor, 0xf1ede4, 0, 0.2, 0, 0.27, 0.25, 0.45, 0, Math.PI / 2).add(GEO.tor, 0xf1ede4, 0, 0.66, 0, 0.2, 0.2, 0.5, 0, Math.PI / 2)), M));
  p.head.add(piece(partGeo('ivoGorro', () => new Builder().add(GEO.hemi, 0xc0392b, 0, 0.12, -0.03, 0.31, 0.3, 0.31).add(GEO.tor, 0xf1ede4, 0, 0.16, -0.03, 0.3, 0.3, 0.36, 0, Math.PI / 2).add(GEO.sph, 0xf1ede4, 0, 0.43, -0.03, 0.085)), M));
  p.armR.add(piece(partGeo('ivoCayado', () => new Builder().add(GEO.cyl, 0x6b4a2e, 0.03, 0.05, 0.08, 0.025, 1.25, 0.025).add(GEO.tor, 0x6b4a2e, 0.03, 0.68, 0.08, 0.09, 0.09, 0.2)), M));
  return p;
}
function buildMarina() {   // Marina, pescadora de la costa: sombrero de lluvia amarillo y una caña
  const p = buildPerson({ top: 0x2f6fa8, bottom: 0x3a4a5a, acc: 0xffd23c, hair: 0x7a2f1a, skin: 0xe0b48c }), M = p.mats[0];
  p.head.add(piece(partGeo('marinaSombrero', () => new Builder().add(GEO.cyl, 0xffd23c, 0, 0.13, -0.08, 0.42, 0.03, 0.5).add(GEO.hemi, 0xffd23c, 0, 0.14, -0.02, 0.31, 0.27, 0.31).add(GEO.cyl, 0x2f6fa8, 0, 0.17, -0.02, 0.315, 0.04, 0.315)), M));
  p.armR.add(piece(partGeo('marinaCana', () => new Builder().add(GEO.cyl, 0x8a5a2b, 0.02, 0.19, 0.51, 0.018, 1.3, 0.018, 0, 0.9).add(GEO.cyl, 0xffffff, 0.02, 0.33, 1.01, 0.007, 0.54, 0.007).add(GEO.sph, 0xe5484d, 0.02, 0.05, 1.01, 0.045)), M));
  return p;
}

// Color de la capa de Pip según la ropa: [afuera, adentro]. La roja es la de siempre.
const CAPE_COLORS = { 'capa-roja': [0xd64545, 0x9c2f2f], 'capa-arena': [0xe3bd74, 0xb98d45], 'capa-blanca': [0xf4f6fa, 0xc3cbd8], 'capa-azul': [0x2f6fd6, 0x1f4fa8],
  // ropa exclusiva de la ruta pacífica (muestra M6): [afuera, adentro, borde]; no sale de la tienda
  'capa-hojas': [0x3f8a3a, 0x27601f, 0x8ad35c], 'capa-bordada': [0x9e3350, 0x6b1f36, 0xf0c14b], 'capa-celeste': [0x8fc7e8, 0x5d9dc4, 0xf1ede4], 'capa-agua': [0x35bfa6, 0x1f8874, 0xf6f1dc] };

// ============================================================
//  DECORADO DE LAS REGIONES (muestra M4): el piso de cada región y sus piezas.
//  Armado como el decorado del juego (un Builder por pantalla), para usar después en el juego tal cual.
// ============================================================
// Paleta del piso de cada región: base, claro y sombra.
const REGION_PISO = {
  selva: { base: '#2e5427', claro: '#3d6f30', sombra: '#1d3a1c' },
  desierto: { base: '#d4ae6c', claro: '#e6cb96', sombra: '#bb9254' },
  nieve: { base: '#e9f1fc', claro: '#ffffff', sombra: '#cfdff5' },
  costa: { base: '#e3d0a2', claro: '#f0e0ba', sombra: '#c0a374' },
};
// La luz de cada región: hemisférica, sol y fondo.
const REGION_LUZ = {
  selva: { sky: 0xe8f7b0, gnd: 0x3d5c2a, hi: 0.85, sun: 0xfff0b0, si: 1.95, bg: 0x1d3020 },
  desierto: { sky: 0xffeccb, gnd: 0x8a5f2e, hi: 0.9, sun: 0xfff2d0, si: 2.3, bg: 0x34261a },
  nieve: { sky: 0xeaf4ff, gnd: 0x8fa4c4, hi: 0.9, sun: 0xf4faff, si: 2.0, bg: 0x27344a },
  costa: { sky: 0xd8f2ff, gnd: 0x5f8890, hi: 0.9, sun: 0xfff8e8, si: 2.1, bg: 0x1b3240 },
};
// La orilla de la costa: línea suave que cruza la playa. El mar queda del lado de z=0 (el fondo del diorama).
const costaLinea = (x) => 2.45 + 0.32 * Math.sin(x * 1.15 + 0.7) + 0.16 * Math.sin(x * 2.4 + 1.9);

// Mancha suave de color: el parche porzones del piso del juego.
function parcheColor(g, x, y, r, col, a) {
  const gr = g.createRadialGradient(x, y, 0, x, y, r);
  gr.addColorStop(0, col); gr.addColorStop(1, col + '00');   // se apaga en su propio color: si no, el degradado pasa por negro y el piso se ensucia
  g.globalAlpha = a; g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2); g.globalAlpha = 1;
}

// Pinta el piso de una región en un canvas de N×N casillas (px píxeles por casilla).
// La fila 0 del canvas es z=0: el fondo del diorama, el lado contrario a la cámara.
function pintarSueloRegion(g, region, N, px, seed = 7) {
  const W = N * px, H = N * px, rnd = rng(seed), P = REGION_PISO[region];
  g.fillStyle = P.base; g.fillRect(0, 0, W, H);
  if (region === 'selva') {
    for (let i = 0; i < 120; i++) parcheColor(g, rnd() * W, rnd() * H, 30 + rnd() * 110, rnd() < 0.5 ? P.claro : P.sombra, 0.22);
    for (let i = 0; i < 800; i++) {   // pasto: hojas cortas
      const x = rnd() * W, y = rnd() * H;
      g.strokeStyle = rnd() < 0.4 ? 'rgba(120,180,85,0.35)' : 'rgba(22,58,22,0.4)'; g.lineWidth = 2;
      g.beginPath(); g.moveTo(x, y); g.lineTo(x + (rnd() - 0.5) * 5, y - 4 - rnd() * 6); g.stroke();
    }
    for (let i = 0; i < 50; i++) {   // hojas caídas
      g.fillStyle = rnd() < 0.5 ? 'rgba(158,116,42,0.5)' : 'rgba(112,80,30,0.45)';
      g.beginPath(); g.ellipse(rnd() * W, rnd() * H, 5 + rnd() * 4, 2.5, rnd() * TAU, 0, TAU); g.fill();
    }
  } else if (region === 'desierto') {
    for (let i = 0; i < 45; i++) parcheColor(g, rnd() * W, rnd() * H, 40 + rnd() * 130, rnd() < 0.5 ? P.claro : P.sombra, 0.2);
    for (let b = 0; b < 34; b++) {   // ondas de duna: bandas suaves que cruzan la arena
      const y0 = (b + 0.5) / 34 * H, amp = 5 + rnd() * 13, ph = rnd() * TAU, w = 4 + rnd() * 9;
      g.strokeStyle = b % 2 ? 'rgba(255,242,208,0.24)' : 'rgba(148,108,58,0.18)'; g.lineWidth = w;
      g.beginPath();
      for (let x = 0; x <= W; x += 8) { const y = y0 + Math.sin(x / px * 1.3 + ph) * amp; x ? g.lineTo(x, y) : g.moveTo(x, y); }
      g.stroke();
    }
    for (let i = 0; i < 1100; i++) { g.fillStyle = rnd() < 0.5 ? 'rgba(120,90,50,0.16)' : 'rgba(255,250,225,0.2)'; g.fillRect(rnd() * W, rnd() * H, 2, 2); }
  } else if (region === 'nieve') {
    for (let i = 0; i < 80; i++) parcheColor(g, rnd() * W, rnd() * H, 40 + rnd() * 140, rnd() < 0.5 ? P.claro : P.sombra, 0.22);
    let hx = 0.7, hz = 5.5;   // huellas: dos pisadas por paso, siguiendo una curva
    for (let i = 0; i < 12; i++) {
      hx += 0.26 + rnd() * 0.12; hz -= 0.4 + rnd() * 0.12;
      for (const s of [-1, 1]) {
        g.fillStyle = 'rgba(138,164,205,0.72)';
        g.beginPath(); g.ellipse((hx + s * 0.09) * px, hz * px, 4.5, 7, 0.25, 0, TAU); g.fill();
      }
    }
    for (let i = 0; i < 600; i++) { g.fillStyle = 'rgba(255,255,255,0.6)'; g.fillRect(rnd() * W, rnd() * H, 2, 2); }
  } else {   // costa
    for (let i = 0; i < 60; i++) parcheColor(g, rnd() * W, rnd() * H, 40 + rnd() * 130, rnd() < 0.5 ? P.claro : P.sombra, 0.2);
    for (let x = 0; x < W; x++) {   // arena mojada: la franja que deja la marea
      const gr = g.createLinearGradient(0, 0, 0, px * 0.75);
      gr.addColorStop(0, 'rgba(148,124,84,0.55)'); gr.addColorStop(1, 'rgba(148,124,84,0)');
      g.fillStyle = gr; g.fillRect(x, costaLinea(x / px) * px, 1, px * 0.75);
    }
    for (let i = 0; i < 900; i++) { g.fillStyle = rnd() < 0.5 ? 'rgba(150,120,70,0.14)' : 'rgba(255,252,235,0.22)'; g.fillRect(rnd() * W, rnd() * H, 2, 2); }
  }
}

// ---- decorado de la selva ----
// Palmera: tronco que se dobla y hojas grandes que caen.
function palmera(B, x, z, h, rnd) {
  const tronco = 0x8a6a42, hoja = 0x3f8a3a, hojaD = 0x2c6a2b;
  const curva = (rnd() - 0.5) * 0.8, seg = 7;
  for (let i = 0; i < seg; i++) {
    const u = i / seg;
    B.add(GEO.cyl, tronco, x + curva * u * u, h * (i + 0.5) / seg, z, 0.14 - u * 0.05, h / seg * 1.12, 0.14 - u * 0.05);
  }
  const tx = x + curva;
  for (let i = 0; i < 8; i++) {   // hojas: cadenas de discos a lo largo de un arco que cae
    const a = i / 8 * TAU + rnd() * 0.4, largo = 0.85 + rnd() * 0.5;
    for (let k = 0; k < 6; k++) {
      const u = (k + 1) / 6, d = u * largo;
      B.add(GEO.sph, i % 2 ? hoja : hojaD, tx + Math.cos(a) * d, h + 0.06 - u * u * 0.6, z + Math.sin(a) * d,
        0.3 * (1 - u * 0.55), 0.05, 0.2 * (1 - u * 0.6), -a);
    }
  }
  for (let i = 0; i < 3; i++) B.add(GEO.sph, 0x6b4a26, tx + (rnd() - 0.5) * 0.22, h - 0.09, z + (rnd() - 0.5) * 0.22, 0.07);
}
// Árbol de hoja ancha: tronco grueso y copa de hojas grandes.
function arbolAncho(B, x, z, h, rnd) {
  const tronco = 0x6b4a2e, hoja = 0x2f7a35, hojaC = 0x479a42;
  B.add(GEO.cyl, tronco, x, h * 0.34, z, 0.2, h * 0.68, 0.2);
  for (let i = 0; i < 6; i++) {
    const a = i / 6 * TAU, d = 0.3 + rnd() * 0.28;
    B.add(GEO.sph, i % 2 ? hoja : hojaC, x + Math.cos(a) * d, h * 0.76 + (rnd() - 0.5) * 0.22, z + Math.sin(a) * d, 0.46 + rnd() * 0.2, 0.26, 0.46 + rnd() * 0.2);
  }
  B.add(GEO.sph, hojaC, x, h * 0.9, z, 0.52, 0.28, 0.52);
}
// Helecho: mata de hojas bajas que se abren desde el suelo.
function helecho(B, x, z, rnd) {
  for (let i = 0; i < 9; i++) {
    const a = i / 9 * TAU + rnd() * 0.3, largo = 0.42 + rnd() * 0.3;
    for (let k = 0; k < 5; k++) {
      const u = (k + 1) / 5, d = u * largo;
      B.add(GEO.sph, i % 2 ? 0x3f8a3a : 0x2f6b2c, x + Math.cos(a) * d, 0.1 + Math.sin(u * 2.4) * 0.18, z + Math.sin(a) * d,
        0.26 * (1 - u * 0.5), 0.04, 0.14 * (1 - u * 0.6), -a);
    }
  }
}
// Liana: enredadera que cuelga de una rama.
function liana(B, x, y, z, largo, rnd) {
  const pts = [];
  for (let i = 0; i <= 6; i++) { const u = i / 6; pts.push([x + Math.sin(u * 4 + rnd()) * 0.09, y - u * largo, z + Math.cos(u * 3.2) * 0.07]); }
  chain(B, 0x3f7a30, pts, 0.055, 0.028);
}
// Flor grande y de color fuerte: cinco pétalos y un centro.
function florFuerte(B, x, z, color) {
  B.add(GEO.cyl, 0x2f7a35, x, 0.16, z, 0.025, 0.32, 0.025);
  for (let i = 0; i < 6; i++) {
    const a = i / 6 * TAU;
    B.add(GEO.sph, color, x + Math.cos(a) * 0.1, 0.34, z + Math.sin(a) * 0.1, 0.13, 0.035, 0.07, -a);
  }
  B.add(GEO.sph, 0xffd23c, x, 0.36, z, 0.06, 0.05, 0.06);
}
// Charco: agua estancada en el pasto.
function charco(B, x, z, r) {
  B.add(GEO.cyl, 0x23412c, x, 0.015, z, r, 0.025, r * 0.78);
}

// ---- decorado del desierto ----
// Cactus: cuerpo verde con dos brazos.
function cactus(B, x, z, h, rnd) {
  const verde = 0x4f8a3a, verdeD = 0x3a6a2b;
  B.add(GEO.cyl, verde, x, h / 2, z, 0.17, h, 0.17);
  B.add(GEO.sph, verdeD, x, h - 0.03, z, 0.16, 0.12, 0.16);
  for (const s of [-1, 1]) {
    const by = h * (0.28 + rnd() * 0.16), bx = x + s * 0.3;
    B.add(GEO.cyl, verde, (x + bx) / 2, by, z, 0.1, 0.32, 0.1, 0, 0, s * Math.PI / 2);
    B.add(GEO.cyl, verde, bx, by + 0.26, z, 0.1, 0.52, 0.1);
    B.add(GEO.sph, verdeD, bx, by + 0.5, z, 0.1, 0.08, 0.1);
  }
}
// Roca rojiza del desierto.
function rocaDesierto(B, x, z, rnd) {
  const c = [0xa85a34, 0x8e4a2c, 0xc07148];
  for (let i = 0; i < 3; i++) {
    const s = 0.18 + rnd() * 0.3;
    B.add(GEO.lump, c[(rnd() * 3) | 0], x + (rnd() - 0.5) * 0.7, s * 0.32, z + (rnd() - 0.5) * 0.7, s, s * 0.68, s * 0.9, rnd() * 3);
  }
}
// Huesos en la arena: un cráneo y dos huesos largos.
function huesos(B, x, z, rnd) {
  const hueso = 0xe8dfc4, hueco = 0x2a2620;
  B.add(GEO.sph, hueso, x, 0.16, z, 0.16, 0.15, 0.18);
  B.add(GEO.box, hueco, x - 0.06, 0.19, z + 0.13, 0.05, 0.05, 0.04);
  B.add(GEO.box, hueco, x + 0.06, 0.19, z + 0.13, 0.05, 0.05, 0.04);
  B.add(GEO.box, hueso, x, 0.11, z + 0.12, 0.17, 0.06, 0.1);
  for (let i = 0; i < 2; i++) {
    const a = rnd() * TAU;
    B.add(GEO.cap, hueso, x + Math.cos(a) * 0.33, 0.07, z + Math.sin(a) * 0.33, 0.05, 0.24, 0.05, 0, 0, Math.PI / 2);
  }
}
// Vasija de barro.
function vasija(B, x, z) {
  const barro = 0xb0663c, barroD = 0x8a4e2c;
  B.add(GEO.cone, barro, x, 0.17, z, 0.18, 0.34, 0.18, 0, Math.PI);
  B.add(GEO.cone, barroD, x, 0.4, z, 0.13, 0.3, 0.13);
  B.add(GEO.tor, barro, x, 0.54, z, 0.14, 0.14, 0.07, 0, Math.PI / 2);
}
// Pedazo de la pirámide: hiladas de sillares que se achican y se retiran, como una esquina.
function piramidePieza(B, x, z, rnd) {
  const piedra = [0xd8b57a, 0xc9a468, 0xe0c48f];
  for (let f = 0; f < 4; f++) {
    const y = 0.24 + f * 0.38, s = 1 - f * 0.15;
    for (let i = 0; i < 3; i++) B.add(GEO.box, piedra[(i + f) % 3], x + i * 0.62 * s, y, z - f * 0.2, 0.64 * s, 0.38, 0.64 * s, (rnd() - 0.5) * 0.1);
  }
}

// ---- decorado de la nieve ----
// Pino nevado: tronco y conos de hoja con la nieve encima.
function pinoNevado(B, x, z, h) {
  const tronco = 0x5c3a24, hoja = 0x2b5c3a, nieve = 0xf2f7ff;
  B.add(GEO.cyl, tronco, x, h * 0.16, z, 0.1, h * 0.32, 0.1);
  for (let i = 0; i < 3; i++) {
    const r = 0.62 - i * 0.13, y = h * (0.34 + i * 0.2);
    B.add(GEO.cone, hoja, x, y, z, r, h * 0.42, r);
    B.add(GEO.cone, nieve, x, y + h * 0.1, z, r * 0.8, h * 0.3, r * 0.8);
  }
}
// Roca con hielo: piedra, nieve encima y un cubito de hielo.
function rocaHielo(B, x, z, rnd) {
  const gris = [0x7d8794, 0x6b7684, 0x8d97a3], hielo = 0xa8d8f0, nieve = 0xf4f8ff;
  for (let i = 0; i < 3; i++) {
    const s = 0.2 + rnd() * 0.3;
    B.add(GEO.lump, gris[(rnd() * 3) | 0], x + (rnd() - 0.5) * 0.6, s * 0.3, z + (rnd() - 0.5) * 0.6, s, s * 0.66, s * 0.9, rnd() * 3);
  }
  B.add(GEO.lump, nieve, x, 0.4, z, 0.32, 0.11, 0.32);
  B.add(GEO.cone, hielo, x + 0.3, 0.18, z - 0.2, 0.09, 0.3, 0.09);
}
// Parche de hielo liso: el piso del puzzle, sin nada encima. Material propio, para que brille como el hielo.
function buildHieloParche(x, z, r) {
  const g = new THREE.Group();
  const borde = new THREE.Mesh(new THREE.CylinderGeometry(r * 1.1, r * 1.14, 0.04, 32), new THREE.MeshStandardMaterial({ color: 0x4f9fd0, roughness: 0.4 }));
  borde.position.y = 0.02; g.add(borde);
  const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r * 0.98, 0.05, 32), new THREE.MeshStandardMaterial({ color: 0x8fd8f5, roughness: 0.08, metalness: 0.05, transparent: true, opacity: 0.88, envMapIntensity: 1.1 }));
  m.position.y = 0.035; m.receiveShadow = true; g.add(m);
  g.position.set(x, 0, z);
  return g;
}

// ---- decorado de la costa ----
// Concha: media palma con nervaduras.
function concha(B, x, z, rnd) {
  const c = rnd() < 0.5 ? 0xf6e3d0 : 0xf0c3b4;
  B.add(GEO.cone, c, x, 0.05, z, 0.13, 0.1, 0.13, 0, Math.PI);
  for (let i = 0; i < 4; i++) B.add(GEO.box, 0xd9a98c, x - 0.09 + i * 0.06, 0.09, z + 0.02, 0.015, 0.02, 0.15);
}
// Muelle de madera: tablones y postes, corto, entrando al mar.
function muelle(B, x, z0, z1, rnd) {
  const madera = 0x8a5a2b, maderaC = 0xa9743a, largo = z0 - z1, n = Math.max(3, Math.round(largo / 0.28));
  for (let i = 0; i < n; i++) {
    const z = z1 + (i + 0.5) * largo / n;
    B.add(GEO.box, i % 2 ? madera : maderaC, x, 0.22, z, 0.9, 0.07, largo / n * 0.75);
  }
  for (const s of [-1, 1]) {
    B.add(GEO.box, maderaC, x + s * 0.42, 0.17, (z0 + z1) / 2, 0.08, 0.08, largo);
    for (let i = 0; i <= 2; i++) B.add(GEO.cyl, madera, x + s * 0.4, -0.12, z1 + i * largo / 2, 0.07, 0.72, 0.07);
  }
}

// Pone el decorado de una región en un Builder, sobre un área de N×N casillas.
// Las posiciones son fijas (la composición de la región) con un poco de azar.
function decorRegion(B, region, N, rnd) {
  const j = (v) => v + (rnd() - 0.5) * 0.26;
  if (region === 'selva') {
    arbolAncho(B, j(0.9), j(0.9), 2.3, rnd);
    palmera(B, j(2.7), j(0.6), 2.7, rnd);
    palmera(B, j(5.1), j(1.3), 2.2, rnd);
    liana(B, 1.4, 2.05, 0.95, 1.15, rnd);
    helecho(B, j(0.8), j(3.8), rnd);
    helecho(B, j(5.2), j(3.5), rnd);
    charco(B, j(3.5), j(4.4), 0.55);
    [[1.5, 2.4, 0xe5484d], [3.9, 1.6, 0xff8a00], [4.8, 3.0, 0xd94fd0], [2.1, 4.6, 0xff5aa8], [1.1, 4.2, 0xffd23c], [5.4, 2.5, 0x9a3fe0]]
      .forEach(([x, z, c]) => florFuerte(B, j(x), j(z), c));
  } else if (region === 'desierto') {
    piramidePieza(B, j(1.15), j(0.85), rnd);
    cactus(B, j(3.0), j(1.1), 1.7, rnd);
    cactus(B, j(5.2), j(1.7), 1.25, rnd);
    rocaDesierto(B, j(5.3), j(3.2), rnd);
    rocaDesierto(B, j(1.0), j(2.5), rnd);
    huesos(B, j(3.7), j(3.8), rnd);
    vasija(B, j(1.6), j(4.1));
  } else if (region === 'nieve') {
    pinoNevado(B, j(1.0), j(0.8), 2.3);
    pinoNevado(B, j(3.2), j(0.5), 1.9);
    pinoNevado(B, j(5.2), j(1.2), 2.5);
    rocaHielo(B, j(5.1), j(3.5), rnd);
    rocaHielo(B, j(0.7), j(2.8), rnd);
  } else {   // el mar queda al fondo (z=0): la playa, las palmeras y las conchas van del lado de la cámara
    palmera(B, j(0.9), j(3.1), 1.75, rnd);
    palmera(B, j(5.1), j(2.9), 1.55, rnd);
    muelle(B, 3.1, 3.3, 0.9, rnd);
    [[2.4, 4.3], [3.9, 4.7], [1.2, 4.5], [4.7, 3.7], [2.8, 5.3]].forEach(([x, z]) => concha(B, j(x), j(z), rnd));
  }
}

// El mar de la costa: la máscara de tierra (1 = tierra, 0 = agua) y el agua con el shader del juego.
function buildAguaCosta(N, R = 16) {
  const W = N * R, H = N * R, data = new Uint8Array(W * H);
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
    const x = (i + 0.5) / R, z = (j + 0.5) / R;
    data[j * W + i] = Math.round(clamp(0.5 + (z - costaLinea(x)) * R * 0.8, 0, 1) * 255);   // 1 = tierra (la playa), 0 = agua
  }
  const tex = new THREE.DataTexture(data, W, H, THREE.RedFormat, THREE.UnsignedByteType);
  tex.magFilter = tex.minFilter = THREE.LinearFilter; tex.needsUpdate = true;
  const m = waterMat(1);
  m.uniforms.uLand.value = tex; m.uniforms.uWorld.value.set(N, N);
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(N, N), m);
  mesh.rotation.x = -Math.PI / 2; mesh.position.set(N / 2, 0.06, N / 2);
  return mesh;
}


// ============================================================
//  MODELOS DE LA HISTORIA (M5): la casa de Pip, el papá, sus pistas, el garrote y el pienso.
//  Quedan listos para usar en el juego; la galería los muestra en 19-muestra.js.
// ============================================================
const PORTAL_CENTRO = 0xb26bff;   // el portal del centro: violeta, distinto de los cuatro de las regiones

// Tres texturas pintadas en un canvas: el piso de madera, la plaza de piedra y la nota del papá.
function texMadera() {
  const cv = document.createElement('canvas'); cv.width = cv.height = 256;
  const g = cv.getContext('2d');
  for (let i = 0; i < 8; i++) {
    const y = i * 32, v = i % 3;
    g.fillStyle = `rgb(${148 + v * 7},${102 + v * 5},${60 + v * 3})`; g.fillRect(0, y, 256, 32);
    g.fillStyle = 'rgba(50,28,10,.6)'; g.fillRect(0, y, 256, 2);
    g.strokeStyle = 'rgba(98,64,30,.35)'; g.lineWidth = 1.2;
    for (let k = 0; k < 3; k++) { const yy = y + 8 + k * 9; g.beginPath(); g.moveTo(0, yy); g.bezierCurveTo(90, yy + 3, 170, yy - 4, 256, yy + 1); g.stroke(); }
  }
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(2.2, 1.3); return t;
}
function texPiedra() {
  const cv = document.createElement('canvas'); cv.width = cv.height = 256;
  const g = cv.getContext('2d'); g.fillStyle = '#6f7480'; g.fillRect(0, 0, 256, 256);
  for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) {
    const x = i * 64 + (j % 2 ? 32 : 0), y = j * 64, v = 132 + ((i * 5 + j * 11) % 6) * 7;
    g.fillStyle = `rgb(${v},${v + 3},${v + 11})`; g.fillRect(x + 2, y + 2, 60, 60);
    g.strokeStyle = 'rgba(40,44,54,.45)'; g.lineWidth = 2; g.strokeRect(x + 2, y + 2, 60, 60);
  }
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(3, 2.4); return t;
}
function texNota() {
  const cv = document.createElement('canvas'); cv.width = 192; cv.height = 256;
  const g = cv.getContext('2d'); g.fillStyle = '#f4ecd8'; g.fillRect(0, 0, 192, 256);
  g.strokeStyle = 'rgba(30,20,12,1)'; g.lineWidth = 9; g.lineCap = 'round';
  for (let i = 0; i < 5; i++) { const y = 52 + i * 38, w = 70 + (i * 41 % 66); g.beginPath(); g.moveTo(26, y); g.bezierCurveTo(26 + w * .3, y - 10, 26 + w * .65, y + 11, 26 + w, y - 3); g.stroke(); }
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t;
}

// La casa de Pip: una habitación con piso de madera, paredes bajas al fondo y a un lado, las dos camas
// (la de Pip ordenada y la del papá vacía y deshecha), la ventana con la luz de la mañana y la mesa
// con la espada, el escudo y la nota.
function buildCasaPip() {
  const root = new THREE.Group(), W = 7, D = 4.2, B = new Builder();
  const wood = 0x8a5a2b, woodD = 0x6b4420, woodL = 0xa87a44, wall = 0xe6d6b4, wallD = 0xcdbb95, cloth = 0x4a6fa8, cream = 0xf2e8d2;
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(W, D), new THREE.MeshStandardMaterial({ map: texMadera(), roughness: 0.85 }));
  floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; root.add(floor);
  B.add(GEO.box, 0x4a3020, 0, -0.14, 0, W, 0.28, D);   // el canto del piso
  // paredes bajas: la del fondo, con la ventana en el medio, y la del lado izquierdo
  B.add(GEO.box, wall, -2.03, 0.75, -D / 2, 2.94, 1.5, 0.14).add(GEO.box, wall, 2.03, 0.75, -D / 2, 2.94, 1.5, 0.14)
    .add(GEO.box, wall, 0, 0.39, -D / 2, 1.12, 0.78, 0.14).add(GEO.box, wall, 0, 1.43, -D / 2, 1.12, 0.14, 0.14)
    .add(GEO.box, wallD, -W / 2, 0.75, 0, 0.14, 1.5, D);
  // marco de la ventana
  B.add(GEO.box, woodD, 0, 0.75, -D / 2 + 0.02, 1.26, 0.12, 0.18).add(GEO.box, woodD, 0, 1.4, -D / 2 + 0.02, 1.26, 0.12, 0.18)
    .add(GEO.box, woodD, -0.62, 1.07, -D / 2 + 0.02, 0.12, 0.74, 0.18).add(GEO.box, woodD, 0.62, 1.07, -D / 2 + 0.02, 0.12, 0.74, 0.18)
    .add(GEO.box, woodD, 0, 1.07, -D / 2 + 0.03, 0.07, 0.66, 0.12);
  // las dos camas: la de Pip ordenada y la del papá deshecha
  const cama = (x, rev) => {
    B.add(GEO.box, woodD, x, 0.2, -1.05, 1.05, 0.22, 2.0).add(GEO.box, wood, x, 0.52, -2.0, 1.05, 0.66, 0.1)
      .add(GEO.box, cream, x, 0.4, -1.05, 0.95, 0.2, 1.9);   // el colchón: su superficie queda en 0,5
    if (!rev) {   // la de Pip: manta estirada y almohada en su lugar
      B.add(GEO.box, cloth, x, 0.55, -0.5, 1.0, 0.1, 1.2).add(GEO.box, 0x3f5f92, x, 0.61, -0.55, 0.88, 0.04, 0.14, 0.04, 0, 0.05)
        .add(GEO.box, 0xfaf6ea, x, 0.58, -1.68, 0.52, 0.16, 0.32);
      return;
    }
    // la del papá: la manta corrida y arrugada, apoyada en el colchón y cayendo por un costado hasta el piso
    B.add(GEO.box, cloth, x + 0.02, 0.55, -0.68, 0.98, 0.1, 1.16)                      // el paño sobre el colchón
      .add(GEO.box, 0x3f5f92, x - 0.06, 0.62, -0.85, 0.86, 0.05, 0.16, 0.05, 0, 0.06)  // un pliegue
      .add(GEO.box, 0x3f5f92, x + 0.12, 0.61, -0.35, 0.8, 0.04, 0.12, -0.04, 0, -0.05) // otro
      .add(GEO.cyl, 0x36568a, x + 0.02, 0.57, -0.13, 0.06, 0.96, 0.06, 0, 0, Math.PI / 2)     // el borde enrollado al pie
      .add(GEO.cyl, 0x36568a, x + 0.49, 0.53, -0.68, 0.07, 1.12, 0.07, 0, Math.PI / 2, 0)    // el rollo sobre el canto
      .add(GEO.box, cloth, x + 0.545, 0.4, -0.66, 0.07, 0.32, 1.06, 0, 0, 0.04)       // la caída por el costado
      .add(GEO.box, cloth, x + 0.6, 0.13, -0.66, 0.07, 0.3, 1.06, 0, 0, 0.22)              // y abajo, abierta
      .add(GEO.box, 0x3f5f92, x + 0.585, 0.27, -0.66, 0.04, 0.5, 0.9, 0, 0, 0.12)         // un pliegue en la caída
      .add(GEO.box, cloth, x + 0.68, 0.05, -0.66, 0.36, 0.08, 0.9, 0, 0, 0.08);           // el bolllo en el piso
    // la almohada, ladeada sobre el colchón
    B.add(GEO.sph, 0xfaf6ea, x - 0.14, 0.59, -1.6, 0.28, 0.11, 0.2, 0.4, 0.12)
      .add(GEO.sph, 0xf0e8d6, x - 0.02, 0.56, -1.72, 0.18, 0.09, 0.15, 0.4, 0.12);
  };
  cama(-2.2, true); cama(2.2, false);
  // la mesa
  B.add(GEO.box, woodL, 0, 0.74, 0.45, 1.8, 0.12, 1.05)
    .add(GEO.box, woodD, -0.78, 0.36, 0.03, 0.12, 0.72, 0.12).add(GEO.box, woodD, 0.78, 0.36, 0.03, 0.12, 0.72, 0.12)
    .add(GEO.box, woodD, -0.78, 0.36, 0.87, 0.12, 0.72, 0.12).add(GEO.box, woodD, 0.78, 0.36, 0.87, 0.12, 0.72, 0.12);
  root.add(B.build());
  // la ventana: el papel deglass del amanecer y el haz de luz que cae sobre la mesa
  const pane = new THREE.Mesh(new THREE.PlaneGeometry(1.12, 0.62), new THREE.MeshBasicMaterial({ color: 0xfff0cd }));
  pane.position.set(0, 1.07, -D / 2 + 0.015); root.add(pane);
  const shaft = new THREE.Mesh(new THREE.ConeGeometry(0.62, 2.3, 18, 1, true), new THREE.MeshBasicMaterial({ color: 0xffe6b0, transparent: true, opacity: 0.16, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }));
  shaft.position.set(0, 0.58, -0.98); shaft.rotation.x = -1.1; root.add(shaft);
  const luz = new THREE.PointLight(0xffd9a0, 3.4, 9, 1.6); luz.position.set(0, 1.15, -1.8); root.add(luz);
  // la espada, el escudo y la nota sobre la mesa: la misma espada y el mismo escudo de Pip
  const heroe = buildHero();
  const espada = heroe.sword; espada.removeFromParent(); espada.position.set(-0.5, 0.83, 0.2); espada.rotation.set(0, Math.PI / 2 + 0.18, 0); root.add(espada);
  const escudo = heroe.shield; escudo.removeFromParent(); escudo.position.set(0.55, 0.86, 0.35); escudo.rotation.set(-Math.PI / 2, 0, 0); escudo.scale.setScalar(1.3); root.add(escudo);
  const nota = new THREE.Mesh(new THREE.PlaneGeometry(0.58, 0.42), new THREE.MeshStandardMaterial({ map: texNota(), roughness: 0.9 }));
  nota.rotation.set(-Math.PI / 2, 0, 0.3); nota.position.set(-0.4, 0.816, 0.68); root.add(nota);
  const papel = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.014, 0.42), new THREE.MeshStandardMaterial({ color: 0xf4ecd8, roughness: 0.9 }));
  papel.rotation.y = 0.3; papel.position.set(-0.4, 0.805, 0.68); root.add(papel);
  // Pip parado al lado de la mesa
  const pip = buildHero(); pip.root.position.set(1.75, 0, 0.4); pip.root.rotation.y = -1.54; root.add(pip.root);
  root.userData.parts = { pip, espada, escudo, nota, papel, shaft, luz };
  root.userData.update = (t) => idlePose(pip, t);
  return root;
}

// El papá de Pip: un hombre grande, con barba canosa, chaleco de cuero, pañuelo azul y morral.
function buildPapaPip() {
  const p = buildPerson({ top: 0xd8c39a, bottom: 0x4a4038, acc: 0x2f6fd6, hair: 0x6b6b73, skin: 0xe8c49a });
  const M = p.mats[0];
  p.head.add(piece(partGeo('m5-papaBarba', () => new Builder()
    .add(GEO.sph, 0xf2f2f8, 0, -0.14, 0.15, 0.21, 0.21, 0.17)
    .add(GEO.box, 0xf2f2f8, 0, -0.035, 0.255, 0.28, 0.07, 0.09)), M));
  p.body.add(piece(partGeo('m5-papaChaleco', () => new Builder()
    .add(GEO.box, 0x6b4420, -0.13, 0.44, 0.02, 0.09, 0.3, 0.19)
    .add(GEO.box, 0x6b4420, 0.13, 0.44, 0.02, 0.09, 0.3, 0.19)
    .add(GEO.box, 0x6b4420, 0, 0.44, -0.11, 0.3, 0.3, 0.08)
    .add(GEO.tor, 0x4a3220, 0, 0.33, 0, 0.21, 0.21, 0.16, 0, Math.PI / 2)
    .add(GEO.box, 0x8a5a2b, 0.21, 0.3, -0.04, 0.28, 0.26, 0.14)), M));
  p.body.add(piece(partGeo('m5-papaPanuelo', () => new Builder()
    .add(GEO.tor, 0x2f6fd6, 0, 0.63, 0, 0.18, 0.18, 0.14, 0, Math.PI / 2)
    .add(GEO.box, 0x2f6fd6, 0.06, 0.5, 0.14, 0.1, 0.26, 0.05)), M));
  p.root.scale.setScalar(1.12);
  return p;
}

// Tela plana con color por vértice: un paño doblado, con pliegue (dos aguas) y las caras mirando para arriba.
function geoTela(pts, tris, col) {
  const g = fanGeo(pts, tris), n = g.attributes.normal, c = new Float32Array(g.attributes.position.count * 3), t = new THREE.Color(col);
  for (let i = 0; i < c.length / 3; i++) {
    if (n.getY(i) < 0) n.setXYZ(i, -n.getX(i), -n.getY(i), -n.getZ(i));
    c[i * 3] = t.r; c[i * 3 + 1] = t.g; c[i * 3 + 2] = t.b;
  }
  g.setAttribute('color', new THREE.BufferAttribute(c, 3));
  return g;
}
// El silbato del papá: uno de metal con su cordón de cuero, tirado en el piso.
function buildSilbato() {
  const root = new THREE.Group(), M = enemyMat({ rough: 0.25, metal: 0.55 });
  const brass = 0xc9a03d, brassD = 0xa8812e, hole = 0x1d2430, leather = 0x6b4a2e;
  root.add(piece(partGeo('m5-silbato', () => new Builder()
    .add(GEO.cyl, brass, 0, 0.075, 0, 0.065, 0.42, 0.065, 0, 0, Math.PI / 2)        // el cuerpo
    .add(GEO.cone, brassD, -0.28, 0.075, 0, 0.055, 0.16, 0.055, 0, 0, Math.PI / 2)  // la boquilla
    .add(GEO.sph, hole, 0.05, 0.13, 0, 0.022)                                       // el holesito
    .add(GEO.tor, brass, 0.24, 0.075, 0, 0.045, 0.045, 0.014, 0, Math.PI / 2)        // la anilla
    .add(GEO.cyl, leather, 0.2, 0.05, -0.14, 0.016, 0.3, 0.016, 0, Math.PI / 2, 0)), M));   // el cordón, atado a la anilla
  const cord = new Builder();   // el lazo del cordón, tirado en el piso detrás del silbato
  for (let i = 0; i < 22; i++) { const a = i / 22 * TAU; cord.add(GEO.sph, leather, 0.15 + Math.cos(a) * 0.2, 0.02, -0.4 + Math.sin(a) * 0.14, 0.018); }
  root.add(piece(partGeo('m5-silbato-cord', () => cord), M));
  return root;
}
function panueloGeo() {
  return partGeo('m5-panuelo', () => {
    const B = new Builder(), rojo = 0xbe4a42, rojoOsc = 0xa33b35, crema = 0xefe2c6;
    // el paño: un triángulo de tela casi plano, con el pliegue marcado y el nudo en la punta de atrás
    const K = [0, 0.022, -0.26], L = [-0.33, 0.016, 0.17], M = [0, 0.014, 0.23], R = [0.33, 0.016, 0.17], Q = [0, 0.032, 0];
    B.raw(geoTela([K, L, Q, M], [[0, 1, 2], [3, 1, 2]], rojoOsc)).raw(geoTela([K, Q, R, M], [[0, 1, 2], [2, 3, 1]], rojo));
    // el borde claro en los dos tramos del borde de adelante, el rolled edge of the back y el pliegue del medio
    B.add(GEO.box, crema, -0.165, 0.02, 0.2, 0.34, 0.025, 0.05, -0.18)
      .add(GEO.box, crema, 0.165, 0.02, 0.2, 0.34, 0.025, 0.05, 0.18)
      .add(GEO.cyl, rojoOsc, 0.165, 0.018, -0.045, 0.016, 0.55, 0.016, 2.225, 0, 1.534)
      .add(GEO.cyl, rojoOsc, -0.165, 0.018, -0.045, 0.016, 0.55, 0.016, 0.917, 0, 1.534)
      .add(GEO.cyl, rojo, 0, 0.026, -0.13, 0.014, 0.27, 0.014, Math.PI / 2, -0.04, Math.PI / 2);
    // el nudo atrás y las dos puntas de tela que salen de él
    B.add(GEO.sph, rojoOsc, 0, 0.036, -0.25, 0.08, 0.028, 0.07).add(GEO.cyl, rojo, 0, 0.038, -0.25, 0.026, 0.14, 0.026, 0, 0, Math.PI / 2)
      .add(GEO.box, rojo, -0.09, 0.04, -0.16, 0.09, 0.014, 0.2, -0.5)
      .add(GEO.box, rojoOsc, 0.09, 0.04, -0.16, 0.09, 0.014, 0.2, 0.5);
    // los lunares
    for (const [x, y, z] of [[-0.09, 0.028, -0.03], [-0.09, 0.021, 0.11], [0.09, 0.028, -0.03], [0.09, 0.021, 0.11], [0, 0.027, 0.1], [0, 0.03, -0.12]])
      B.add(GEO.cyl, crema, x, y, z, 0.032, 0.012, 0.032);
    return B;
  });
}
function buildPanueloProp() {
  const g = new THREE.Group(), m = piece(panueloGeo(), MAT.static);
  m.rotation.y = -0.7; g.add(m);
  return g;
}
function brujulaGeo() {
  return partGeo('m5-brujula', () => new Builder()
    .add(GEO.cyl, 0xc9a03d, 0, 0.07, 0, 0.29, 0.14, 0.29)
    .add(GEO.cyl, 0xf4ecd8, 0, 0.15, 0, 0.23, 0.03, 0.23)
    .add(GEO.box, 0xd63b3b, 0, 0.175, 0, 0.34, 0.02, 0.04, 0, 0, 0.7)
    .add(GEO.tor, 0xc9a03d, 0, 0.2, -0.24, 0.08, 0.08, 0.05, 0, Math.PI / 2));
}
function buildBrujulaProp() {
  const g = new THREE.Group(); g.add(piece(brujulaGeo(), MAT.static)); return g;
}
function buildHojaProp() {
  const g = new THREE.Group();
  const hoja = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.66), new THREE.MeshStandardMaterial({ map: texNota(), roughness: 0.9 }));
  hoja.rotation.set(-Math.PI / 2, 0, -0.22); hoja.position.y = 0.025; g.add(hoja);
  return g;
}
// Las pistas del papá: un pañuelo, una brújula, una página de la nota y su silbato, del mismo tamaño para que se reconozcan.
function buildPistasPapa() {
  const root = new THREE.Group(), M = enemyMat();
  const panuelo = new THREE.Group(); panuelo.position.set(-1.35, 0, 0); panuelo.rotation.y = -0.7;   // de costado, para que se lea la tela y no una punta
  panuelo.add(piece(panueloGeo(), M));
  root.add(panuelo);
  const brujula = new THREE.Group(); brujula.position.set(-0.45, 0, 0);
  brujula.add(piece(brujulaGeo(), M));
  root.add(brujula);
  const pagina = new THREE.Group(); pagina.position.set(1.35, 0, 0);
  const hoja = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.66), new THREE.MeshStandardMaterial({ map: texNota(), roughness: 0.9 }));
  hoja.rotation.set(-Math.PI / 2, 0, -0.22); hoja.position.y = 0.021; pagina.add(hoja);
  pagina.add(piece(partGeo('m5-pagina', () => new Builder().add(GEO.box, 0xf4ecd8, 0, 0.01, 0, 0.5, 0.02, 0.66)), M));
  root.add(pagina);
  const silbato = buildSilbato(); silbato.position.set(0.45, 0, 0); silbato.rotation.y = 0.3; root.add(silbato);   // el silbato, con su cordón
  return root;
}

// El garrote: un palo de madera con un nudo pesado en la cabeza. Nada que ver con la espada.
function buildGarrote() {
  const root = new THREE.Group(), swing = new THREE.Group();
  root.add(swing);
  swing.add(piece(partGeo('m5-garrote', () => new Builder()
    .add(GEO.cyl, 0x8a5a2b, 0, 0, 0.45, 0.06, 0.9, 0.06, 0, Math.PI / 2)
    .add(GEO.sph, 0x9a6a35, 0, 0, 0.95, 0.19)
    .add(GEO.sph, 0x7a4a20, 0, 0, 0.04, 0.11)
    .add(GEO.tor, 0x5c3317, 0, 0, 0.8, 0.1, 0.1, 0.15, 0, Math.PI / 2)
    .add(GEO.tor, 0x5c3317, 0, 0, 0.2, 0.09, 0.09, 0.13, 0, Math.PI / 2)), enemyMat()));
  root.userData.swing = swing;
  return root;
}

// El garrote en la mano de Pip, en el lugar de la espada: mismo enganche que la espada y algo ladeado,
// para que no se tape la cara.
function ponerGarrote(h) {
  const club = buildGarrote();
  club.position.set(0, -0.21, 0.03);
  club.rotation.set(0, 0, -0.5);
  h.armR.add(club);
  h.club = club;
  h.sword.visible = false;
  return club;
}

// Pip con el garrote en la mano, en lugar de la espada.
function buildPipGarrote() {
  const h = buildHero();
  ponerGarrote(h);
  return h;
}

// El cuenco de pienso: madera y bellotas.
function buildCuencoPienso() {
  const root = new THREE.Group(), M = enemyMat();
  root.add(piece(partGeo('m5-cuenco', () => new Builder()
    .add(GEO.cyl, 0x8a5a2b, 0, 0.1, 0, 0.34, 0.2, 0.34)
    .add(GEO.cyl, 0x5c3317, 0, 0.19, 0, 0.29, 0.04, 0.29)), M));
  for (const [x, z, r] of [[0.09, 0.05, 0], [-0.11, -0.07, 0.6], [0.03, -0.13, 1.3], [-0.03, 0.12, 2.1]]) {
    const b = piece(partGeo('m5-bellota', () => new Builder().add(GEO.sph, 0x8a5a2b, 0, 0, 0, 0.085).add(GEO.cyl, 0x5c3317, 0, 0.08, 0, 0.055, 0.035, 0.055)), M, x, 0.2, z);
    b.rotation.y = r; root.add(b);
  }
  return root;
}

// Un árbol del pueblo: tronco y copa. De él sale el pienso.
function buildArbolPienso() {
  const root = new THREE.Group(), M = enemyMat();
  root.add(piece(partGeo('m5-arbol', () => new Builder()
    .add(GEO.cyl, 0x6b4420, 0, 0.75, 0, 0.19, 1.5, 0.19)
    .add(GEO.sph, 0x3f8f4a, 0, 1.8, 0, 0.8, 0.66, 0.8)
    .add(GEO.sph, 0x4fa35a, -0.5, 1.5, 0.22, 0.52, 0.44, 0.52)
    .add(GEO.sph, 0x357a40, 0.45, 1.55, -0.28, 0.47, 0.4, 0.47)), M));
  return root;
}

// Recursos compartidos de los estados pacíficos (dormido y aureola verde), usados en el juego y en la galería.
let Z_TEX = null;
const AURA_RING_GEO = new THREE.TorusGeometry(0.3, 0.055, 8, 24);
const AURA_HALO_GEO = new THREE.SphereGeometry(0.46, 16, 12);
function spriteZ() {
  if (!Z_TEX) {
    const cv = document.createElement('canvas'); cv.width = cv.height = 64;
    const g = cv.getContext('2d'); g.font = 'bold 54px system-ui, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.strokeStyle = 'rgba(20,30,50,.65)'; g.lineWidth = 6; g.strokeText('Z', 32, 34);
    g.fillStyle = '#eaf4ff'; g.fillText('Z', 32, 34);
    Z_TEX = new THREE.CanvasTexture(cv); Z_TEX.colorSpace = THREE.SRGBColorSpace;
  }
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: Z_TEX, transparent: true, depthWrite: false }));
  s.scale.setScalar(0.42);
  return s;
}
function aureolaVerde() {
  const g = new THREE.Group();
  const anillo = new THREE.Mesh(AURA_RING_GEO, new THREE.MeshBasicMaterial({ color: 0x7dffb0 }));
  anillo.rotation.x = Math.PI / 2; g.add(anillo);
  const halo = new THREE.Mesh(AURA_HALO_GEO, new THREE.MeshBasicMaterial({ color: 0x4dff88, transparent: true, opacity: 0.15, depthWrite: false }));
  halo.position.y = 0.05; g.add(halo);
  g.userData.anillo = anillo; g.userData.halo = halo;
  return g;
}

