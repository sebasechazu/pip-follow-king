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

// Portal: arco de piedra con la gema de su región en la clave. color = null lo deja cerrado (gema gris, sin remolino).
function buildPortal(color) {
  const root = new THREE.Group();
  root.add(piece(partGeo('portal', () => {
    const b = new Builder(), a = 0x9aa0ad, c = 0x7f8592;
    for (const s of [-1, 1]) b.add(GEO.box, c, s * 0.95, 0.1, 0, 0.56, 0.2, 0.62).add(GEO.box, a, s * 0.95, 0.85, 0, 0.4, 1.3, 0.48).add(GEO.box, c, s * 0.95, 1.56, 0, 0.5, 0.12, 0.58);
    for (let i = 0; i < 9; i++) { const an = Math.PI * (i + 0.5) / 9; b.add(GEO.box, i % 2 ? a : c, Math.cos(an) * 0.95, 1.62 + Math.sin(an) * 0.72, 0, 0.36, 0.3, 0.48, 0, 0, an - Math.PI / 2); }   // dovelas
    return b.add(GEO.box, 0x5c616d, 0, 0.02, 0, 2.5, 0.04, 0.9);   // umbral
  }), MAT.static));
  for (const z of [0.3, -0.3]) { const g = gem(color); g.position.set(0, 2.4, z); g.scale.setScalar(1.5); root.add(g); }   // una gema por cara
  if (color) {   // abierto: remolino de luz del color de su región, con el centro más claro y el borde saturado
    const sw = new THREE.Group(); sw.position.set(0, 1.3, 0); root.add(sw);
    const mat = (o) => new THREE.MeshBasicMaterial({ map: swirlTex(color), transparent: true, opacity: o, depthWrite: false, side: THREE.DoubleSide });
    const a = new THREE.Mesh(new THREE.CircleGeometry(0.74, 40), mat(1)), b = new THREE.Mesh(new THREE.CircleGeometry(0.42, 32), mat(0.75));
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
