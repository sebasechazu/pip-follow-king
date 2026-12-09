// ============================================================
//  GAME STATE & LOGIC
// ============================================================
const world = new THREE.Group(); scene.add(world);
const SPEED = 4.3, ATK_DUR = 0.24, ATK_CD = 0.3;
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

function newGame() {
  validateScreens();
  if (S) {   // free GPU resources of the previous run (shared geometry/materials simply re-upload)
    world.traverse(o => {
      if (o.geometry) o.geometry.dispose();
      for (const m of o.material ? (Array.isArray(o.material) ? o.material : [o.material]) : []) { if (m.map) m.map.dispose(); m.dispose(); }
    });
    world.clear();
  }
  S = { mode: 'title', flags: {}, map: new Array(GW * GH).fill('#'), solid: new Uint8Array(GW * GH).fill(1), screens: [], screen: null, solids: [], proj: [], fx: [], rings: [],
        shake: 0, hitstop: 0, grace: 0, fade: null, look: null, dlg: null, toastT: 0, endT: 0, time: 0, taken: [], dead: [], p: null, cam: { x: 0, z: 0, snap: true } };
  S.screens = SCREENS.map(buildScreen);
  buildOutskirts();
  const h = buildHero();
  S.p = { ...h, x: S.start.x, z: S.start.z, r: 0.27, dir: Math.PI, hp: 6, maxHp: 6, coins: 0, acorns: 0, hasKey: false, lvl: 1, wear: defaultWear(), owned: [],
          atk: 0, atkHit: false, atkCd: 0, inv: 0, flash: 0, kx: 0, kz: 0, blocking: false, blk: 0, moving: false, walk: 0, run: 0, pushT: 0, dead: false };
  world.add(h.root);
  enterScreen(S.screens.find(s => s.map.some(r => r.includes('P'))), true);   // the screen with P
  h.root.position.set(S.p.x, 0, S.p.z); h.root.rotation.y = S.p.dir;
  fadeEl.style.opacity = 0;
  hudKey = ''; updateHUD(); $('bossbar').classList.add('hidden');
}

