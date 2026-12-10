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
function gem(color) {
  const c = color ?? GEM_OFF, m = new THREE.Mesh(gemGeo(), new THREE.MeshStandardMaterial({ color: c, roughness: color ? 0.15 : 0.5, emissive: color ? c : 0x000000, emissiveIntensity: color ? 1.6 : 0 }));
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

// Fuente del Cruce: la fuente de la aldea (misma geometría y misma animación) con 4 gemas alrededor.
function buildFuenteCruce(encendidas = ['selva', 'desierto']) {
  const root = new THREE.Group(), g = new THREE.Group(); g.scale.setScalar(1.425); root.add(g);   // como en el juego: el bloque de 3×3 casillas
  const m = new THREE.Mesh(fountainGeo(), MAT.static); m.castShadow = m.receiveShadow = true; g.add(m);
  const jet = new THREE.Mesh(GEO.cyl, JET_MAT); g.add(jet);
  const drops = [0, 1, 2, 3].map(() => { const d = new THREE.Mesh(GEO.sph, JET_MAT); d.scale.setScalar(0.065); g.add(d); return d; });
  root.userData.update = (t) => animateFountain({ jet, drops, x: 0, z: 0 }, t);
  const pos = [[0, -0.78], [0.78, 0], [-0.78, 0], [0, 0.78]];   // norte, este, oeste, sur, en unidades de la pieza
  REGION_ORDER.forEach((n, i) => { const gm = gem(encendidas.includes(n) ? REGION_COLORS[n] : null); gm.position.set(pos[i][0], 0.42, pos[i][1]); gm.scale.setScalar(1.7); g.add(gm); });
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
  const enMano = piece(cocoG, M, 0, -0.44, 0.04), volando = piece(cocoG, M); armR.add(enMano); g.add(volando);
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
  return { root, g, eyes, mats, pose, color: fur };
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
  return { root, g, eyes, mats, pose, color: green };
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
  return { root, g, eyes, mats, pose, color: shell };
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
  return { root, g, eyes, mats, pose, color: band };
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
