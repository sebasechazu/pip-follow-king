// ---- per-frame world animation that runs in every mode ----
// The fountain jet rises and falls a little, and four drops fall from its tip into the basin. Driven by the global clock: no state to reset.
function animateFountain(scr, t) {
  const f = scr.fountain; if (!f) return;
  const h = 0.55 + Math.sin(t * 2.6) * 0.1, top = 1.0 + h;
  f.jet.scale.set(0.08, h, 0.08); f.jet.position.y = 1.0 + h / 2;
  f.drops.forEach((d, i) => {
    const u = (t * 1.1 + i / f.drops.length) % 1, a = i * 2.4 + t * 0.5, r = 0.1 + 0.4 * u;   // u: 0 at the tip, 1 in the basin
    d.position.set(f.x + Math.sin(a) * r, top - (top - 0.34) * u * u, f.z + Math.cos(a) * r);
  });
  if (f.gems) REGION_ORDER.forEach((k, i) => {
    const m = f.gems[k]; if (!m) return;
    if (m.userData.on) { m.rotation.y = t * 1.4 + i; m.position.y = 0.56 + Math.sin(t * 2.5 + i) * 0.03; }
    else { m.rotation.y = 0; m.position.y = 0.56; }
  });
}
function animateWorld(dt) {
  const scr = S.screen, t = timeU.value, p = S.p;
  if (S.mode !== 'dying') animatePlayer(dt);
  updateFx(dt);
  for (const n of scr.npcs) updateNpc(n, dt, t);
  for (const a of scr.animals) updateAnimal(a, dt, t, scr);
  for (const q of scr.torches) {   // braseros: dos llamas que laten y un resplandor que respira
    q.f.scale.y = q.sy * (1 + Math.sin(t * 13 + q.f.position.x) * 0.16); q.f2.scale.y = q.sy2 * (1 + Math.sin(t * 19 + q.f.position.x * 2) * 0.22); q.f2.rotation.y += dt * 2.5;
    q.glow.scale.setScalar(q.gs * (1 + Math.sin(t * 9 + q.f.position.x) * 0.1));
  }
  for (const s of S.screens) if (s.group.visible) for (const g of s.gates) {
    if (g.open && g.sink < 1) { g.sink = Math.min(1, g.sink + dt * 1.6); g.mesh.position.y = -1.25 * g.sink; if (g.sink >= 1) g.mesh.visible = false; }
    else if (!g.open && g.sink > 0) { g.mesh.visible = true; g.sink = Math.max(0, g.sink - dt * 2.4); g.mesh.position.y = -1.25 * g.sink; }
  }
  for (const d of scr.doors) if (d.open && d.sink < 1) { d.sink = Math.min(1, d.sink + dt * 1.1); d.mesh.position.y = -1.6 * d.sink; if (d.sink >= 1) d.mesh.visible = false; }
  for (const c of scr.chests) { const { lid, glint } = c.mesh.userData; lid.rotation.x = lerp(lid.rotation.x, c.open ? -1.9 : 0, 1 - Math.exp(-8 * dt)); glint.visible = !c.open; }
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
  for (const b of scr.wells) b.position.y = 0.95 + Math.sin(t * 1.6 + b.position.x) * 0.08;
  animateFountain(scr, t);
  for (const b of scr.bushes.values()) {   // rustle in the wind, harder when Pip brushes past
    const near = hyp(p.x - b.x, p.z - b.z) < 1.5;
    b.mesh.scale.setScalar(1 + Math.sin(t * 2.4 + b.x * 3) * 0.03 + (near ? Math.sin(t * 18) * 0.07 : 0));
  }
  for (const o of S.screens) if (o !== scr && o.group.visible) {   // neighbours in view keep moving instead of freezing
    for (const n of o.npcs) updateNpc(n, dt, t, o);
    for (const a of o.animals) updateAnimal(a, dt, t, o);
    for (const it of o.items) { it.t += dt; animateItem(it.mesh, it.t); }
    animateFountain(o, t);
  }
  for (const o of S.screens) if (o.portal && o.portal.open) o.portal.mesh.userData.update?.(t);   // el remolino de los portales abiertos gira
  if (scr.centerPortal && scr.centerPortal.userData.update) scr.centerPortal.userData.update(t);
}
// Villagers: stroll around their spot, stop and face Pip when he is close, and wave hello.
function updateNpc(n, dt, t, scr = S.screen) {
  const p = S.p, dx = p.x - n.x, dz = p.z - n.z, d = hyp(dx, dz), play = S.mode === 'play';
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
  } else if (n.t <= 0 && !n.still) {   // pick a spot on plain grass near home: off the path, away from the screen edges (a vendor with `still` never leaves her post)
    let tx = n.home.x, tz = n.home.z;
    for (let i = 0; i < 6; i++) {
      const a = Math.random() * TAU, r = 0.4 + Math.random() * n.roam, x = n.home.x + Math.sin(a) * r, z = n.home.z + Math.cos(a) * r;
      if (x < scr.ox + 2.5 || x > scr.ox + SW - 2.5 || z < scr.oz + 2.5 || z > scr.oz + SH - 2.5) continue;
      if (scr.map[Math.floor(z - scr.oz)][Math.floor(x - scr.ox)] !== '.') continue;
      if (hyp(x - n.x, z - n.z) < 0.45) continue;
      tx = x; tz = z; break;
    }
    if (hyp(tx - n.x, tz - n.z) >= 0.45) { n.tx = tx; n.tz = tz; n.st = 'walk'; n.t = 4; }
    else n.t = 2 + Math.random() * 2;
  }   // idle: solo mueve la cabeza (n.head.rotation.y), sin girar el cuerpo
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
// Village animals: stroll a little inside their circle, stop, peck or look around. They never leave the circle and never cross a solid.
function updateAnimal(a, dt, t, scr = S.screen) {
  a.t -= dt;
  if (a.st === 'walk') {
    const wx = a.tx - a.x, wz = a.tz - a.z, len = hyp(wx, wz);
    if (len < 0.1 || a.t <= 0) { a.st = 'idle'; a.t = 1 + Math.random() * 2.5; }
    else {
      a.dir = turn(a.dir, Math.atan2(wx, wz), dt * 5);   // it turns to look where it is going...
      const ox = a.x, oz = a.z;
      moveEnt(a, wx / len * a.speed * dt, wz / len * a.speed * dt);   // ...but it walks straight at the spot, so it can never swing out of its circle
      if (hyp(a.x - ox, a.z - oz) < a.speed * dt * 0.3) { a.st = 'idle'; a.t = 0.8; }   // blocked: wait
    }
  } else if (a.t <= 0) {   // next spot: on plain grass inside the circle, where it fits
    for (let i = 0; i < 6 && a.st !== 'walk'; i++) {
      const an = Math.random() * TAU, r = Math.random() * a.roam, x = a.home.x + Math.sin(an) * r, z = a.home.z + Math.cos(an) * r;
      if (scr.map[Math.floor(z - scr.oz)]?.[Math.floor(x - scr.ox)] !== '.' || !freeAt(x, z, a.r)) continue;
      a.tx = x; a.tz = z; a.st = 'walk'; a.t = 3;
    }
    if (a.st !== 'walk') a.t = 1;
  }
  if (hyp(a.x - a.home.x, a.z - a.home.z) > a.roam + 0.15) { a.tx = a.home.x; a.tz = a.home.z; a.st = 'walk'; a.t = 3; }   // hard limit of the zone
  const walking = a.st === 'walk';
  a.ph += dt * (walking ? 13 : 0);
  const sw = walking ? Math.sin(a.ph) : 0;
  a.root.position.set(a.x - scr.ox, walking ? Math.abs(sw) * 0.03 : 0, a.z - scr.oz);
  a.root.rotation.y = turn(a.root.rotation.y, a.dir, dt * 8);
  if (a.legs) {   // hen: waddles, and pecks now and then
    a.legs.forEach((l, i) => { l.rotation.x = (i ? -sw : sw) * 0.6; });
    a.g.rotation.x = walking ? 0 : Math.max(0, Math.sin(t * 2.4 + a.home.x * 3)) ** 6 * 0.7;
    a.g.rotation.z = sw * 0.1;
  } else {   // cat: the tail sways, the body bobs when it walks
    a.tail.rotation.y = Math.sin(t * 2.2 + a.home.x) * 0.5;
    a.g.position.y = walking ? Math.abs(sw) * 0.02 : 0;
  }
}
function updateCamera(dt) {
  const c = S.cam, p = S.p, n = S.talk;
  S.shake = Math.max(0, S.shake - dt * 1.8);
  const sx = (Math.random() - 0.5) * S.shake, sz = (Math.random() - 0.5) * S.shake;
  S.zoom = lerp(S.zoom || 0, S.mode === 'dialog' && n ? 1 : 0, 1 - Math.exp(-6 * dt));
  const k = n ? S.zoom : 0;   // aim a bit below the speakers, so the dialogue box does not cover them
  const tx = lerp(p.x, n ? (p.x + n.x) / 2 : p.x, k), tz = lerp(p.z, n ? (p.z + n.z) / 2 + 0.7 : p.z, k);   // aim a bit below the speakers, so the dialogue box does not cover them
  if (c.snap) { c.x = tx; c.z = tz; c.snap = false; } else { const f = 1 - Math.exp(-12 * dt); c.x += (tx - c.x) * f; c.z += (tz - c.z) * f; }   // teleports jump, walking glides
  const cx = c.x + sx, cz = c.z + sz, dist = camDist * (1 - lerp(ZOOM_PLAY, ZOOM_TALK, k));
  postMat.uniforms.uMax.value = rt.height * 0.011 * 0.3;   // the close view needs much less tilt-shift blur
  $('obj').classList.toggle('hidden', S.mode === 'dialog' && !!n);   // the objective box would sit on top of the close-up
  camera.position.set(cx, Math.sin(TILT) * dist, cz + Math.cos(TILT) * dist);
  camera.lookAt(cx, 0, cz);
  sun.position.set(cx - 5, 15, cz + 6); sun.target.position.set(cx, 0, cz); sun.target.updateMatrixWorld();
  ground.position.set(cx, -0.05, cz);
  updateHouseCut(dt);
}
// See-through window in the houses: open it, smoothly, while a house stands between the camera and Pip (feet or head), and close it otherwise.
let houseRad = 0;
const _head = new THREE.Vector3(), _feet = new THREE.Vector3();
function updateHouseCut(dt) {
  const p = S.p, c = camera.position;
  _feet.set(p.x, 0.15, p.z); _head.set(p.x, 0.9, p.z);
  let hit = false;
  for (const s of S.screens) { if (!s.group.visible) continue; for (const h of s.houses) if (segHitsBox(c, _feet, h) || segHitsBox(c, _head, h)) { hit = true; break; } if (hit) break; }
  houseRad = lerp(houseRad, hit ? 1.3 : 0, 1 - Math.exp(-10 * dt));
  HOUSE_U.uPip.value.copy(_feet).setY(0.5);
  HOUSE_U.uRad.value = houseRad < 0.02 ? 0 : houseRad;
}

// The game view keeps a 4:3 shape: pillarboxed in landscape, placed at the top in portrait (touch controls sit below it).
function resize() {
  const vw = innerWidth, vh = innerHeight, portrait = vw / vh < 4 / 3;
  document.body.classList.toggle('portrait', portrait);
  const w43 = portrait ? vw : Math.min(vw, vh * 4 / 3), h43 = w43 * 3 / 4;   // the old 4:3 view: the HUD and the camera fit are still based on it
  const w = portrait ? w43 : Math.min(vw, vh * 16 / 9), h = portrait ? h43 : w * 9 / 16;   // landscape: 16:9, as large as fits
  stage.style.width = w + 'px'; stage.style.height = h + 'px';
  const st = document.documentElement.style;
  st.setProperty('--u', Math.max(w43 / 100, 5.6) + 'px'); st.setProperty('--vwpx', vw + 'px'); st.setProperty('--px', clamp(Math.min(vw, vh) / 70, 4.6, 8) + 'px');   // --u has a floor so the HUD stays readable on phones
  camera.aspect = w / h; camera.updateProjectionMatrix();
  if (introCam) { introCam.aspect = w / h; introCam.updateProjectionMatrix(); }
  if (houseCam) { houseCam.aspect = w / h; houseCam.updateProjectionMatrix(); }
  const pr = pixelRatio * Math.min(1, Math.sqrt(1.15 * w43 * h43 / (w * h)));   // 16:9 draws more pixels: keep the count of the 4:3 view
  renderer.setPixelRatio(pr); renderer.setSize(w, h, false);
  const pw = Math.round(w * pr), ph = Math.round(h * pr);
  rt.setSize(pw, ph); postMat.uniforms.uPx.value.set(1 / pw, 1 / ph); postMat.uniforms.uMax.value = ph * 0.011;
  layoutTouch(vw, w, portrait);
  mmDibujar();   // el minimapa y el mapa grande se redibujan al cambiar el tamaño
}
// Touch controls: centred in the free strip beside the stage when they fit, otherwise pinned to the edge over the game, faded.
function layoutTouch(vw, w, portrait) {
  const t = $('touch'), px = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--px')) || 5.14, free = Math.max(0, (vw - w) / 2);
  const fit = !portrait && free >= 27 * px;   // the button cluster is the wider of the two
  t.classList.toggle('over', !portrait && !fit);
  t.style.setProperty('--sl', (fit ? (free - 16 * px) / 2 : 4 * px) + 'px');
  t.style.setProperty('--sr', (fit ? (free - 27 * px) / 2 : 4 * px) + 'px');
}

function tick(dt) {   // one simulation step (also driven manually by the test hook)
  timeU.value += dt;
  readInput();
  if (S.mode !== 'play') hidePrompt();   // end screens, pause and dialogue: no prompt left over from the last frame in play
  stickZone.style.pointerEvents = S.mode === 'play' ? 'auto' : 'none';   // menus, dialogue and end screens stay tappable under the stick area
  $('touch').classList.toggle('dlg', S.mode === 'dialog' || S.mode === 'pause' || S.mode === 'shop' || S.mode === 'map' || S.mode === 'intro');   // the box is at the bottom: keep the pads out of the way while it is open
  if (S.mode === 'pause') { pressed.clear(); return; }   // paused: nothing moves, the camera stays, no fight sounds
  if (S.mode === 'intro') { updateIntro(dt); minimapaUpdate(); pressed.clear(); return; }
  if (S.houseFade) { hidePrompt(); stepHouseFade(dt); }
  else if (S.inHouse) {
    if (S.mode === 'play') { S.time += dt; updateHouse(dt); }
    else if (S.mode === 'dialog') { S.time += dt; updateDialog(dt); }
  }
  else if (S.mode === 'play') { S.time += dt; if (S.fade) { S.fadeIn = 0; stepFade(dt); } else { if (S.fadeIn > 0) { S.fadeIn = Math.max(0, S.fadeIn - dt); fadeEl.style.opacity = S.fadeIn / FADE_T; } update(dt); } }
  else if (S.mode === 'map') { if (S.fade) stepFade(dt); }   // el mapa grande está abierto: Pip no se mueve, el mundo sigue vivo
  else if (S.mode === 'dialog') { S.time += dt; updateDialog(dt); }
  else if (S.mode === 'dying' || S.mode === 'winwait') {
    S.endT -= dt;
    if (S.mode === 'dying') { S.p.root.rotation.y += dt * 12; S.p.root.scale.setScalar(Math.max(0.01, S.endT / 1.6)); }
    if (S.endT <= 0) showEnd(S.mode === 'winwait');
  }
  S.grace = Math.max(0, S.grace - dt);
  if (S.inHouse) { if (S.mode !== 'dying') animatePlayer(dt); }
  else { animateWorld(dt); applyLook(dt); updateCamera(dt); }
  if (S.toastT > 0 && (S.toastT -= dt) <= 0) toastEl.classList.remove('on');
  updateHUD();
  minimapaUpdate();
  pressed.clear();
}
let last = performance.now(), fpsAcc = 0, fpsN = 0;
function frame(now) {
  requestAnimationFrame(frame);
  const raw = (now - last) / 1000; last = now;
  if (MUESTRA_ON) { stepMuestra(Math.min(raw, 1 / 30)); return; }   // galería: su propia escena, sin tocar el juego
  if (!S.manual) tick(Math.min(raw, 1 / 30));
  renderer.info.reset();
  if (S.mode === 'intro') { renderIntro(); }
  else if (S.mode === 'shop') { shopHero.root.rotation.y += Math.min(raw, 1 / 30) * 0.7; renderShopView(); }   // the shop shows its own studio instead of the world
  else if (S.inHouse) { renderHouse(); }
  else { renderer.setRenderTarget(rt); renderer.render(scene, camera); }
  if (S.mode !== 'shop' && S.mode !== 'intro' && !S.inHouse) { renderer.setRenderTarget(null); renderer.render(postScene, postCam); }
  if ((fpsAcc += Math.min(raw, 0.1)) > 0 && ++fpsN >= 120) {   // drop resolution if the device cannot hold the frame rate, raise it again when there is headroom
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
  updatePlates(dt);
  updateInteraction();
  const p = S.p, scr = S.screen;   // crossing an edge moves to the next screen; the camera just keeps following Pip
  const hd = scr.interact.find(it => it.kind === 'houseDoor');
  if (hd && !S.fade && !S.houseFade && S.grace <= 0 && Math.abs(p.x - hd.x) < 0.45 && p.z > hd.z && p.z < hd.z + 0.62 && input.mz < -0.35) { enterHouse(); return; }
  const sx = Math.floor(p.x / SW), sz = Math.floor(p.z / SH);
  if (sx !== scr.sx || sz !== scr.sz) {
    const ns = S.screens.find(s => s.sx === sx && s.sz === sz);
    if (ns && zoneOf(ns) !== zoneOf(scr)) S.fade = { t: 0, to: ns, done: false };   // into the cave or out of it: black out first
    else if (ns && p.x - ns.ox > EDGE && ns.ox + SW - p.x > EDGE && p.z - ns.oz > EDGE && ns.oz + SH - p.z > EDGE) enterScreen(ns, false);   // hysteresis: the screen changes once Pip is a little way in, so pacing on the edge does not flip it every frame
  }
  // Portales y cruces entre regiones: Pip pisa la casilla de salida o mira el arco del portal; abierto → fundido a negro y se arma la otra región; apagado → aviso (una vez por toque).
  const lx = p.x - scr.ox, lz = p.z - scr.oz, cr = CRUCES.find(c => {
    if (c.de !== scr.id) return false;
    const sx = lx + Math.sin(p.dir) * c.p, sz = lz + Math.cos(p.dir) * c.p;
    if (c.portal) {
      const ew = c.x === 0 || c.x === SW - 1;
      return Math.abs(sx - (c.x + 0.5)) < (ew ? 0.68 : 1.1) && Math.abs(sz - (c.z + 0.5)) < (ew ? 1.1 : 0.68);
    }
    return (c.x === Math.floor(lx) && c.z === Math.floor(lz)) || (c.x === Math.floor(sx) && c.z === Math.floor(sz));
  });
  if (cr && !S.toque) {
    S.toque = true;
    if (cr.a && (!cr.portal || scr.portal.open)) S.fade = { t: 0, to: SCREENS.find(d => d.id === cr.a), done: false, at: [cr.tx, cr.tz], dir: cr.dir };
    else if (cr.portal && scr.portal.open && !cr.a) { S.talk = scr.portal; say('Portal', ['Todavía no se puede pasar.']); }
    else { S.talk = scr.portal; say('Portal', ['Este portal está apagado.']); }
  } else if (!cr) S.toque = false;
}
// Crossing between zones: Pip freezes, the screen goes black, the zone changes behind the black, and he comes out just inside the other side.
const FADE_T = 0.35;
function stepFade(dt) {
  const f = S.fade, p = S.p; f.t += dt;
  if (!f.done && f.t >= FADE_T) {
    f.done = true;
    const from = S.screen; let ns = f.to;
    if (!ns.group) { armRegion(ns.region); ns = S.screens.find(s => s.id === ns.id); }   // cruce de región: se suelta una y se arma la otra con la pantalla en negro
    if (f.at) { p.x = ns.ox + f.at[0] + 0.5; p.z = ns.oz + f.at[1] + 0.5; }
    else if (ns.sx !== from.sx) p.x = ns.ox < from.ox ? ns.ox + SW - 0.9 : ns.ox + 0.9;
    else p.z = ns.oz < from.oz ? ns.oz + SH - 0.9 : ns.oz + 0.9;   // at: casilla de llegada de un portal
    if (f.dir !== undefined) { p.dir = f.dir; p.root.rotation.y = f.dir; }
    p.kx = p.kz = 0; p.dash = 0; p.slide = null; p.inkT = 0;
    p.root.position.set(p.x, 0, p.z);
    enterScreen(ns, true);   // light, background, music, camera and save use the new coordinates
    keys.clear(); pressed.clear(); tj.x = tj.z = 0; tj.b = false; input.mx = input.mz = 0; input.block = false;   // nothing stays held across the crossing
    S.grace = 0.8;
  }
  fadeEl.style.opacity = f.done ? clamp(1 - (f.t - FADE_T) / FADE_T, 0, 1) : clamp(f.t / FADE_T, 0, 1);
  if (f.t >= FADE_T * 2) { const after = f.after; S.fade = null; fadeEl.style.opacity = 0; if (after) after(); }
}

// Phones: on the first tap go fullscreen and lock landscape, so the game fills the screen with the phone held sideways.
async function lockLandscape() {
  try { await document.documentElement.requestFullscreen({ navigationUI: 'hide' }); } catch (e) { /* not allowed here */ }
  try { await screen.orientation.lock('landscape'); } catch (e) { /* unsupported: the browser keeps the system rotation */ }
}

// ---- boot ----
let newGameMs = 0;   // how long the last newGame() took, for the perf notes
try { const t0 = performance.now(); newGame(); newGameMs = performance.now() - t0; } catch (e) {   // a broken screen must be visible on the page, not only in the console
  const d = document.createElement('div'); d.id = 'err'; d.textContent = e.message; document.body.appendChild(d); throw e;
}
resize();
addEventListener('resize', resize);
const showTitle = () => {   // with a save the title offers Continuar / Nueva partida; without one it stays as it was
  const has = hasSave();
  $('menu').classList.toggle('hidden', !has); $('go').classList.toggle('hidden', has); $('ask').classList.add('hidden');
  if (has) $('cont').focus();
};
if (!MUESTRA_ON) showTitle();
$('title').addEventListener('pointerdown', (e) => { if (e.pointerType === 'touch') addEventListener('pointerup', lockLandscape, { once: true }); titleStart(); });   // a touch only grants fullscreen when the finger lifts
$('muestralink').addEventListener('pointerdown', (e) => e.stopPropagation());   // the link opens the gallery instead of starting the game
$('cont').addEventListener('click', continueGame);
$('new').addEventListener('click', () => { $('ask').classList.remove('hidden'); $('no').focus(); });
$('no').addEventListener('click', () => { $('ask').classList.add('hidden'); $('cont').focus(); });
$('yes').addEventListener('click', () => { clearSave(); showTitle(); startIntro(); });   // fresh world: nothing was applied at the title
$('dlg').addEventListener('pointerdown', (e) => { if (!e.target.closest('#dlgopts')) pressed.add('interact'); });
$('introskip').addEventListener('click', (e) => { e.stopPropagation(); finishIntro(); });
$('shopclose').addEventListener('click', closeShop);
$('shopgo').addEventListener('click', shopConfirm);
$('again').addEventListener('click', restart);
$('full').classList.toggle('hidden', !document.fullscreenEnabled);
$('full').addEventListener('click', () => { if (document.fullscreenElement) document.exitFullscreen(); else lockLandscape(); });
$('mute').addEventListener('click', (e) => { e.stopPropagation(); toggleMute(); });
$('pbtn').addEventListener('click', () => setPause(true));
$('resume').addEventListener('click', () => setPause(false));
$('ctrlbtn').addEventListener('click', () => { $('pausebox').classList.add('hidden'); $('ctrlbox').classList.remove('hidden'); });
$('ctrlback').addEventListener('click', () => { $('ctrlbox').classList.add('hidden'); $('pausebox').classList.remove('hidden'); });
$('quit').addEventListener('click', quitToMenu);
if (matchMedia('(pointer: coarse)').matches) $('touch').classList.remove('hidden');
addEventListener('pointerdown', (e) => {
  if (e.pointerType === 'touch') { $('touch').classList.remove('hidden'); if (S && S.target) promptEl.innerHTML = S.target.label; }
}, { passive: true });
addEventListener('keydown', () => {
  if (!$('touch').classList.contains('hidden')) { $('touch').classList.add('hidden'); if (S && S.target) promptEl.innerHTML = '<b>E</b> ' + S.target.label; }
});
requestAnimationFrame(frame);

// Small hook for automated tests (teleport between screens).
window.__game = {
  get S() { return S; },
  tick,
  internals: { nearestFree, freeAt, addItem, openPortal, openShop, closeShop, applyOutfit, shopHero, syncFountain, kingReward, startIntro, finishIntro, toggleWeapon, setWeapon, putToSleep, feedEnemy, pacifyEnemy, regionEnemyTotal, regionDeadIds, regionPacifiedIds, regionPeaceReady, ofrendaRegion, doOfrenda, grantPacifico, enterHouse, exitHouse, leaveHouseImmediate, housePos: () => houseSt && { x: houseSt.x, z: houseSt.z } },   // what the automated checks need beyond S and tick
  kill(e) { damageEnemy(e, 99, 0, 0, false); },   // test hooks: kill an enemy, kill the king, hurt Pip
  hitBoss() { const b = S.screen.boss; if (b) { b.vuln = true; b.hit(99); } },
  hurt(dmg) { return hurtPlayer(dmg, S.p.x + 1, S.p.z); },
  look: () => ({ k: S.look.k, bg: scene.background.getHexString(), hi: +hemi.intensity.toFixed(3), si: +sun.intensity.toFixed(3) }),
  newGameMs: () => +newGameMs.toFixed(1),
  regionMs: () => +regionMs.toFixed(1),
  info: () => ({ calls: renderer.info.render.calls, tris: renderer.info.render.triangles, geometries: renderer.info.memory.geometries, textures: renderer.info.memory.textures, rt: [rt.width, rt.height], stage: [stage.offsetWidth, stage.offsetHeight] }),
  tp(id, tx, tz) { leaveHouseImmediate(); S.fade = null; fadeEl.style.opacity = 0; const d = SCREENS.find(x => x.id === id); if (d.region !== S.region.id) armRegion(d.region); const s = S.screens.find(x => x.id === id); if (S.screen !== s) enterScreen(s, true); S.p.x = s.ox + tx + 0.5; S.p.z = s.oz + tz + 0.5; S.p.kx = S.p.kz = 0; S.cam.snap = true; },
};
