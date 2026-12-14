// ============================================================
//  GAME STATE & LOGIC
// ============================================================
const world = new THREE.Group(); scene.add(world);
const SPEED = 4.3, ATK_DUR = 0.24, ATK_CD = 0.3, DASH_DUR = 0.2, DASH_SPEED = 15, DASH_CD = 0.8, PIENSO_MAX = 20, SLEEP_DUR = 6, EAT_DUR = 1.1;
let S = null, hudKey = '';

const fadeEl = document.createElement('div');   // black curtain for the crossing between zones
fadeEl.style.cssText = 'position:fixed;inset:0;background:#000;opacity:0;pointer-events:none;z-index:99';
document.body.appendChild(fadeEl);
const pmats = new Map();
function pmat(c) { let m = pmats.get(c); if (!m) { m = mat(c, { rough: 0.4 }); pmats.set(c, m); } return m; }
function burst(x, y, z, color, n = 6, speed = 3) {
  for (let i = 0; i < n; i++) {
    const m = new THREE.Mesh(GEO.sph, pmat(color)); m.scale.setScalar(0.05 + Math.random() * 0.05); m.position.set(x, y, z); world.add(m);
    const a = Math.random() * TAU, s = speed * (0.4 + Math.random() * 0.6);
    S.fx.push({ m, vx: Math.sin(a) * s, vy: 2 + Math.random() * 3, vz: Math.cos(a) * s, life: 0.45 + Math.random() * 0.3 });
  }
}
function ringFx(x, z, r, color) {
  const m = new THREE.Mesh(RING_GEO, new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.9, depthWrite: false, side: THREE.DoubleSide }));
  m.rotation.x = -Math.PI / 2; m.position.set(x, 0.09, z); world.add(m); S.rings.push({ m, r, t: 0 });
}
function updateFx(dt) {
  for (let i = S.fx.length - 1; i >= 0; i--) {
    const f = S.fx[i]; f.life -= dt;
    if (f.life <= 0) { world.remove(f.m); S.fx.splice(i, 1); continue; }
    f.vy -= 12 * dt; const p = f.m.position;
    p.x += f.vx * dt; p.y = Math.max(0.03, p.y + f.vy * dt); p.z += f.vz * dt;
    f.m.scale.multiplyScalar(Math.max(0, 1 - dt * 1.6));
  }
  for (let i = S.rings.length - 1; i >= 0; i--) {
    const f = S.rings[i]; f.t += dt; const k = f.t / 0.45;
    if (k >= 1) { world.remove(f.m); f.m.material.dispose(); S.rings.splice(i, 1); continue; }
    f.m.scale.setScalar(0.2 + f.r * k); f.m.material.opacity = 0.9 * (1 - k);
  }
}

// ---- regiones: solo se arma la región en la que está Pip; al salir se suelta y se guarda su estado ----
let regionMs = 0;   // cuánto tardó en armarse la región actual (se muestra en la pausa)
const SHARED_RES = new Set([...Object.values(GEO), ...BUSH_GEOS, GRASS_GEO, JUNGLE_GRASS_GEO, FLOWER_GEO, RING_GEO, ITEM_RING_GEO, ITEM_RING_MAT, ITEM_MAT, HEART_MAT, GLINT_MAT, GRASS_MAT, FLOWER_MAT, POOL_MAT, GLOW_TEX, MAT.static, WATER_MAT, WATER_FULL_MAT, PUFF_MAT, JET_MAT, HOUSE_MAT, AURA_RING_GEO, AURA_HALO_GEO, ARROW_GEO, BAT_SHADOW_GEO, BAT_SHADOW_MAT]);   // lo cacheado y compartido: no se libera al soltar una región
const sharedRes = (r) => {   // lo cacheado se consulta en vivo: hay geometrías y materiales que se crean después de arrancar
  if (SHARED_RES.has(r) || r === GLINT_MAT || (Z_TEX && r === Z_TEX) || (typeof ARROW_MAT !== 'undefined' && r === ARROW_MAT)) return true;
  for (const g of PART_GEOS.values()) if (g === r) return true;
  for (const m of pmats.values()) if (m === r) return true;
  for (const t of SWIRL_TEX.values()) if (t === r) return true;
  return false;
};
function regionState() {   // lo que se conserva de la región armada al soltarla (lo mismo que guarda el guardado, más bloques, arbustos e ítems sueltos)
  const st = { chests: [], doors: [], gates: [], seal: false, blocks: {}, bushes: [], items: [], pacified: [], dead: [], ofrenda: false };
  for (const s of S.screens) {
    for (const c of s.chests) if (c.open) st.chests.push(tileId(s, c.x, c.z));
    if (s.doors.some(d => d.open)) st.doors.push(s.id);
    if (s.portal && s.portal.region === 'selva' && s.portal.open) st.seal = true;   // el sello del guardado viejo es el portal norte abierto
    if (s.solved) st.gates.push(s.id);
    if (s.blocks.length) st.blocks[s.id] = s.blocks.map(b => [b.x, b.z]);
    for (const b of s.bushes.values()) st.bushes.push(tileId(s, b.x, b.z));
    for (const it of s.items) if (!it.perm) st.items.push([s.id, it.kind, it.x, it.z]);   // monedas y corazones sueltos: no se pierden al cruzar
  }
  st.pacified = S.pacified.filter(id => regionOf(id.split(':')[0]) === S.region.id);
  st.dead = S.dead.filter(id => regionOf(id.split(':')[0]) === S.region.id);   // los enemigos muertos en esta región
  st.ofrenda = !!S.ofrenda[S.region.id];
  st.bushCut = S.bushCut[S.region.id] || 0;
  return st;
}
function dropRegion() {   // saca de la escena la región armada y libera sus geometrías, materiales y texturas propias
  const free = (o) => {
    if (o.isInstancedMesh) o.dispose();   // libera los buffers de las instancias (pasto, flores)
    if (o.geometry && !sharedRes(o.geometry)) o.geometry.dispose();
    for (const m of o.material ? (Array.isArray(o.material) ? o.material : [o.material]) : []) if (!sharedRes(m)) { if (m.map && !sharedRes(m.map)) m.map.dispose(); m.dispose(); }
  };
  for (const s of S.screens) { s.group.traverse(free); world.remove(s.group); }
  if (S.scenery) for (const g of [S.scenery.in, S.scenery.out]) { g.traverse(free); world.remove(g); }
  for (const f of S.fx) world.remove(f.m);
  for (const f of S.rings) { world.remove(f.m); f.m.material.dispose(); }
  for (const q of S.proj) { q.mesh.traverse(free); world.remove(q.mesh); }
  S.fx.length = S.rings.length = S.proj.length = 0; S.screens = []; S.solids = []; S.scenery = null; S.screen = null;
}
function armRegion(id) {   // arma una región: su grilla, sus campos y sus pantallas; antes suelta la anterior y guarda su estado
  const t0 = performance.now();
  if (S.region) { S.regionState[S.region.id] = regionState(); dropRegion(); }
  const reg = REGIONS[id], saved = S.regionState[id] || {};   // lo que se conservó de esta región cuando se soltó
  S.region = reg; delete S.regionState[id];
  GW = reg.cols * SW; GH = (reg.z0 + reg.rows) * SH;
  S.map = new Array(GW * GH).fill('#'); S.solid = new Uint8Array(GW * GH).fill(1);
  resetFields();
  S.screens = reg.screens.map(d => buildScreen(d, SCREENS.indexOf(d)));
  buildOutskirts();
  applyRegionState(saved);
  regionMs = performance.now() - t0;
}

function newGame() {
  validateScreens();
  if (typeof leaveHouseImmediate === 'function') leaveHouseImmediate();
  if (S) {   // free GPU resources of the previous run (shared geometry/materials simply re-upload)
    world.traverse(o => {
      if (o.geometry) o.geometry.dispose();
      for (const m of o.material ? (Array.isArray(o.material) ? o.material : [o.material]) : []) { if (m.map) m.map.dispose(); m.dispose(); }
    });
    world.clear();
  }
  S = { mode: 'title', flags: {}, map: [], solid: null, screens: [], screen: null, solids: [], proj: [], fx: [], rings: [], region: null, regionState: {}, visited: [], bushCut: {},
        shake: 0, hitstop: 0, grace: 0, fade: null, fadeIn: 0, inHouse: false, houseFade: null, look: null, dlg: null, toastT: 0, endT: 0, time: 0, taken: [], dead: [], pacified: [], ofrenda: {}, p: null, cam: { x: 0, z: 0, snap: true } };
  armRegion('centro');
  const h = buildHero();
  S.p = { ...h, x: S.start.x, z: S.start.z, r: 0.27, dir: 0, hp: 6, maxHp: 6, coins: 0, acorns: 0, pienso: 0, weapon: 'sword', club: null, hasKey: false, lvl: 1, wear: defaultWear(), owned: [],
          atk: 0, atkHit: false, atkCd: 0, dash: 0, dashCd: 0, dashDir: Math.PI, dashFx: 0, slide: null, inkT: 0, inv: 0, flash: 0, kx: 0, kz: 0, blocking: false, blk: 0, moving: false, walk: 0, run: 0, pushT: 0, dead: false };
  world.add(h.root);
  enterScreen(S.screens.find(s => s.map.some(r => r.includes('P'))), true);   // the screen with P
  h.root.position.set(S.p.x, 0, S.p.z); h.root.rotation.y = S.p.dir;
  fadeEl.style.opacity = 0;
  hudKey = ''; updateHUD(); $('bossbar').classList.add('hidden');
}

