// ---- per-frame world animation that runs in every mode ----
function animateWorld(dt) {
  const scr = S.screen, t = timeU.value, p = S.p;
  if (S.mode !== 'dying') animatePlayer(dt);
  updateFx(dt);
  for (const n of scr.npcs) updateNpc(n, dt, t);
  for (const q of scr.torches) { q.f.scale.y = 0.36 + Math.sin(t * 13 + q.f.position.x) * 0.06; q.glow.scale.setScalar(2 + Math.sin(t * 9 + q.f.position.x) * 0.25); }
  for (const g of scr.gates) if (g.open && g.sink < 1) { g.sink = Math.min(1, g.sink + dt * 1.1); g.mesh.position.y = -1.25 * g.sink; if (g.sink >= 1) g.mesh.visible = false; }
  for (const d of scr.doors) if (d.open && d.sink < 1) { d.sink = Math.min(1, d.sink + dt * 1.1); d.mesh.position.y = -1.6 * d.sink; if (d.sink >= 1) d.mesh.visible = false; }
  for (const c of scr.chests) { const lid = c.mesh.userData.lid; lid.rotation.x = lerp(lid.rotation.x, c.open ? -1.9 : 0, 1 - Math.exp(-8 * dt)); }
  for (const b of scr.blocks) {
    if (b.at > 0) b.at -= dt;
    const k = b.at > 0 ? clamp(1 - b.at / 0.16, 0, 1) : 1;
    b.mesh.position.set(lerp(b.ax, b.x, k) - scr.ox, 0, lerp(b.az, b.z, k) - scr.oz);
  }
  for (const q of scr.chimneys) {   // chimney smoke: a puff every half second or so
    q.t -= dt; if (q.t > 0) continue;
    q.t = 0.45 + Math.random() * 0.4;
    const m = new THREE.Mesh(GEO.sph, PUFF_MAT); m.position.set(q.x, q.y, q.z); scr.group.add(m); scr.puffs.push({ m, life: 1.8 });
  }
  for (let i = scr.puffs.length - 1; i >= 0; i--) {
    const f = scr.puffs[i]; f.life -= dt;
    if (f.life <= 0) { scr.group.remove(f.m); scr.puffs.splice(i, 1); continue; }
    f.m.position.y += dt * 0.55; f.m.position.x += dt * 0.18;
    f.m.scale.setScalar(Math.sin((1 - f.life / 1.8) * Math.PI) * 0.24);
  }
  for (const g of scr.lamps) g.scale.setScalar(1.3 + Math.sin(t * 9 + g.position.x) * 0.18);
  for (const b of scr.wells) b.position.y = 0.95 + Math.sin(t * 1.6 + b.position.x) * 0.08;
  if (scr.fountain) { const k = Math.sin(t * 8) * 0.12; scr.fountain.scale.set(0.05 - k * 0.1, 0.5 + k, 0.05 - k * 0.1); scr.fountain.position.y = 1.0 + scr.fountain.scale.y / 2; }
  for (const b of scr.bushes.values()) {   // rustle in the wind, harder when Pip brushes past
    const near = hyp(p.x - b.x, p.z - b.z) < 1.5;
    b.mesh.scale.setScalar(1 + Math.sin(t * 2.4 + b.x * 3) * 0.03 + (near ? Math.sin(t * 18) * 0.07 : 0));
  }
  const s = scr.seal;
  if (s) {
    if (s.open) { s.fade = Math.min(1, s.fade + dt * 1.5); s.mesh.userData.m.opacity = 0.5 * (1 - s.fade); if (s.fade >= 1) s.mesh.visible = false; }
    else s.mesh.userData.m.opacity = 0.4 + 0.15 * Math.sin(t * 3);
  }
}
// Villagers: stroll around their spot, stop and face Pip when he is close, and wave hello.
function updateNpc(n, dt, t) {
  const p = S.p, scr = S.screen, dx = p.x - n.x, dz = p.z - n.z, d = hyp(dx, dz), play = S.mode === 'play';
  let walking = false;
  n.t -= dt;
  if (d < 3.2 || !play) {
    if (d < 3.2) n.dir = turn(n.dir, Math.atan2(dx, dz), dt * 6);
    if (d < 2.6 && play && n.t <= 0) { n.wave = 1.4; n.t = 5; }
  } else if (n.st === 'walk') {
    const wx = n.tx - n.x, wz = n.tz - n.z;
    if (hyp(wx, wz) < 0.12 || n.t <= 0) { n.st = 'idle'; n.t = 1.5 + Math.random() * 3; }
    else {
      n.dir = turn(n.dir, Math.atan2(wx, wz), dt * 6);
      const ox = n.x, oz = n.z;
      moveEnt(n, Math.sin(n.dir) * 1.1 * dt, Math.cos(n.dir) * 1.1 * dt);
      walking = hyp(n.x - ox, n.z - oz) > 0.3 * dt;
      if (!walking) { n.st = 'idle'; n.t = 1; }   // blocked: give up and wait
    }
  } else if (n.t <= 0) {   // pick a spot on plain grass near home: off the path, away from the screen edges
    let tx = n.home.x, tz = n.home.z;
    for (let i = 0; i < 6; i++) {
      const a = Math.random() * TAU, r = 0.4 + Math.random() * n.roam, x = n.home.x + Math.sin(a) * r, z = n.home.z + Math.cos(a) * r;
      if (x < scr.ox + 2.5 || x > scr.ox + SW - 2.5 || z < scr.oz + 2.5 || z > scr.oz + SH - 2.5) continue;
      if (scr.map[Math.floor(z - scr.oz)][Math.floor(x - scr.ox)] !== '.') continue;
      tx = x; tz = z; break;
    }
    n.tx = tx; n.tz = tz; n.st = 'walk'; n.t = 4;
  } else n.dir += Math.sin(t * 0.9 + n.home.x) * dt * 0.5;   // idle: glance around
  n.wave = Math.max(0, n.wave - dt);
  n.ph += dt * (walking ? 9 : 0);
  const sw = walking ? Math.sin(n.ph) : 0, k = 1 - Math.exp(-14 * dt);
  n.legs.forEach((l, i) => { l.rotation.x = (i ? -sw : sw) * 0.7; });
  const br = Math.sin(t * 2 + n.home.x), far = d > 3.2;
  n.body.position.y = walking ? Math.abs(Math.sin(n.ph)) * 0.04 : br * 0.015;
  n.body.scale.y = walking ? 1 : 1 - br * 0.02;
  n.head.rotation.y = far ? Math.sin(t * 0.8 + n.home.z) * 0.3 : 0;   // looks around when Pip is not near
  n.head.rotation.x = n.wave > 0 ? Math.sin(t * 9) * 0.12 : br * 0.03;
  n.eyes.scale.y = lerp(n.eyes.scale.y, (t + n.home.x) % 3.7 < 0.12 ? 0.15 : 1, 1 - Math.exp(-40 * dt));
  n.armL.rotation.x = -sw * 0.5;
  n.armR.rotation.x = lerp(n.armR.rotation.x, n.wave > 0 ? -2.6 : sw * 0.5, k);
  n.armR.rotation.z = n.wave > 0 ? Math.sin(t * 14) * 0.35 : 0;
  n.root.position.set(n.x - scr.ox, 0, n.z - scr.oz);
  n.root.rotation.y = turn(n.root.rotation.y, n.dir, dt * 8);
}
function updateCamera(dt) {
  const c = S.cam;
  if (c.t < 1) { c.t = Math.min(1, c.t + dt / c.dur); if (c.t >= 1) { showOnly(S.screen, null); c.axis = null; } }
  S.shake = Math.max(0, S.shake - dt * 1.8);
  const sx = (Math.random() - 0.5) * S.shake, sz = (Math.random() - 0.5) * S.shake;
  const n = S.talk, p = S.p;
  S.zoom = lerp(S.zoom || 0, S.mode === 'dialog' && n ? 1 : 0, 1 - Math.exp(-6 * dt));
  const k = n ? S.zoom : 0;   // aim a bit below the speakers, so the dialogue box does not cover them
  const cx = lerp(camX(), n ? (p.x + n.x) / 2 : 0, k) + sx, cz = lerp(camZ(), n ? (p.z + n.z) / 2 + 1.1 : 0, k) + sz, dist = camDist * (1 - ZOOM_IN * k);
  postMat.uniforms.uMax.value = rt.height * 0.011 * (1 - 0.7 * k);   // less tilt-shift blur up close
  $('obj').classList.toggle('hidden', S.mode === 'dialog' && !!n);   // the objective box would sit on top of the close-up
  camera.position.set(cx, Math.sin(TILT) * dist, cz + Math.cos(TILT) * dist);
  camera.lookAt(cx, 0, cz);
  sun.position.set(cx - 5, 15, cz + 6); sun.target.position.set(cx, 0, cz); sun.target.updateMatrixWorld();
  ground.position.set(cx, -0.05, cz);
}

// The game view keeps a 4:3 shape: pillarboxed in landscape, placed at the top in portrait (touch controls sit below it).
function resize() {
  const vw = innerWidth, vh = innerHeight, portrait = vw / vh < 4 / 3;
  document.body.classList.toggle('portrait', portrait);
  const w = portrait ? vw : Math.min(vw, vh * 4 / 3), h = w * 3 / 4;
  stage.style.width = w + 'px'; stage.style.height = h + 'px';
  const st = document.documentElement.style;
  st.setProperty('--u', Math.max(w / 100, 5.6) + 'px'); st.setProperty('--vwpx', vw + 'px'); st.setProperty('--px', clamp(Math.min(vw, vh) / 70, 4.6, 8) + 'px');   // --u has a floor so the HUD stays readable on phones
  renderer.setPixelRatio(pixelRatio); renderer.setSize(w, h, false);
  const pw = Math.round(w * pixelRatio), ph = Math.round(h * pixelRatio);
  rt.setSize(pw, ph); postMat.uniforms.uPx.value.set(1 / pw, 1 / ph); postMat.uniforms.uMax.value = ph * 0.011;
}

function tick(dt) {   // one simulation step (also driven manually by the test hook)
  timeU.value += dt;
  readInput();
  stickZone.style.pointerEvents = S.mode === 'play' ? 'auto' : 'none';   // menus, dialogue and end screens stay tappable under the stick area
  if (S.mode === 'play') { S.time += dt; update(dt); }
  else if (S.mode === 'dialog') { S.time += dt; updateDialog(dt); }
  else if (S.mode === 'dying' || S.mode === 'winwait') {
    S.endT -= dt;
    if (S.mode === 'dying') { S.p.root.rotation.y += dt * 12; S.p.root.scale.setScalar(Math.max(0.01, S.endT / 1.6)); }
    if (S.endT <= 0) showEnd(S.mode === 'winwait');
  }
  animateWorld(dt);
  updateCamera(dt);
  if (S.toastT > 0 && (S.toastT -= dt) <= 0) toastEl.classList.remove('on');
  updateHUD();
  pressed.clear();
}
let last = performance.now(), fpsAcc = 0, fpsN = 0;
function frame(now) {
  requestAnimationFrame(frame);
  const raw = (now - last) / 1000; last = now;
  if (!S.manual) tick(Math.min(raw, 1 / 30));
  renderer.info.reset();
  renderer.setRenderTarget(rt); renderer.render(scene, camera);
  renderer.setRenderTarget(null); renderer.render(postScene, postCam);
  if ((fpsAcc += Math.min(raw, 0.1)) > 0 && ++fpsN >= 120) {   // drop resolution if the device cannot hold the frame rate
    const avg = fpsAcc / fpsN; fpsAcc = fpsN = 0;
    if (avg > 1 / 48 && pixelRatio > 1) { pixelRatio = Math.max(1, pixelRatio - 0.25); resize(); }
  }
}

function update(dt) {
  if (S.hitstop > 0) { S.hitstop -= dt; return; }
  updatePlayer(dt);
  updateEnemies(dt);
  updateProjectiles(dt);
  updateItems(dt);
  updatePlates();
  updateInteraction();
  const p = S.p, scr = S.screen;   // screen-by-screen camera: crossing an edge pans to the next screen
  if (S.cam.t >= 1) {
    const sx = Math.floor(p.x / SW), sz = Math.floor(p.z / SH);
    if (sx !== scr.sx || sz !== scr.sz) {
      const ns = S.screens.find(s => s.sx === sx && s.sz === sz);
      if (ns) {
        enterScreen(ns, false);
        const c = S.cam; c.axis = null; c.px = p.x; c.pz = p.z;
        if (ns.sx > scr.sx) { c.axis = 'x'; c.px = scr.ox + SW + 0.9; } else if (ns.sx < scr.sx) { c.axis = 'x'; c.px = scr.ox - 0.9; }
        else if (ns.sz > scr.sz) { c.axis = 'z'; c.pz = scr.oz + SH + 0.9; } else { c.axis = 'z'; c.pz = scr.oz - 0.9; }
      }
    }
  }
}

// Phones: on the first tap go fullscreen and lock landscape, so the game fills the screen with the phone held sideways.
async function lockLandscape() {
  try { await document.documentElement.requestFullscreen({ navigationUI: 'hide' }); } catch (e) { /* not allowed here */ }
  try { await screen.orientation.lock('landscape'); } catch (e) { /* unsupported: the browser keeps the system rotation */ }
}

// ---- boot ----
try { newGame(); } catch (e) {   // a broken screen must be visible on the page, not only in the console
  const d = document.createElement('div'); d.id = 'err'; d.textContent = e.message; document.body.appendChild(d); throw e;
}
resize();
addEventListener('resize', resize);
const showTitle = () => {   // with a save the title offers Continuar / Nueva partida; without one it stays as it was
  const has = hasSave();
  $('menu').classList.toggle('hidden', !has); $('go').classList.toggle('hidden', has); $('ask').classList.add('hidden');
  if (has) $('cont').focus();
};
showTitle();
$('title').addEventListener('pointerdown', (e) => { if (e.pointerType === 'touch') lockLandscape(); titleStart(); });
$('cont').addEventListener('click', continueGame);
$('new').addEventListener('click', () => { $('ask').classList.remove('hidden'); $('no').focus(); });
$('no').addEventListener('click', () => { $('ask').classList.add('hidden'); $('cont').focus(); });
$('yes').addEventListener('click', () => { clearSave(); showTitle(); startPlay(); });   // fresh world: nothing was applied at the title
$('dlg').addEventListener('pointerdown', () => pressed.add('interact'));
$('again').addEventListener('click', restart);
$('mute').addEventListener('click', (e) => { e.stopPropagation(); toggleMute(); });
if (matchMedia('(pointer: coarse)').matches || navigator.maxTouchPoints > 0) $('touch').classList.remove('hidden');
addEventListener('pointerdown', (e) => { if (e.pointerType === 'touch') $('touch').classList.remove('hidden'); }, { passive: true });
requestAnimationFrame(frame);

// Small hook for automated tests (teleport between screens).
window.__game = {
  get S() { return S; },
  tick,
  info: () => ({ calls: renderer.info.render.calls, tris: renderer.info.render.triangles, geometries: renderer.info.memory.geometries }),
  tp(id, tx, tz) { const s = S.screens.find(x => x.id === id); if (S.screen !== s) enterScreen(s, true); S.p.x = s.ox + tx + 0.5; S.p.z = s.oz + tz + 0.5; S.p.kx = S.p.kz = 0; },
};
