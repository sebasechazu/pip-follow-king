// ============================================================
//  INTRO EN LA CASA DE PIP (solo en "Nueva partida", salteable)
// ============================================================
const NOTA_LINES = ['"Pip: cuidá del pueblo.', 'No me busques hasta que la fuente esté entera.', 'Te quiero mucho. Papá."'];
const INTRO_STEPS = [
  { name: 'Narrador', lines: ['Una mañana, Pip se despertó…', '…y la cama de papá estaba vacía.'],
    shots: [{ tx: 0, ty: 0.4, tz: 0, dist: 12.2, pipX: 2.25, pipZ: 0.65, pipDir: -1.9 }, { tx: -1.7, ty: 0.4, tz: -0.6, dist: 8.6, pipX: 2.1, pipZ: 0.6, pipDir: -1.8 }] },
  { name: 'Pip', lines: ['¿Papá? ¿Dónde estás?', '¡Dejó su espada y su escudo! Y una nota.'],
    shots: [{ tx: -0.2, ty: 0.45, tz: -0.2, dist: 10.2, pipX: 1.55, pipZ: 0.45, pipDir: -Math.PI / 2 }, { tx: 0.1, ty: 0.5, tz: 0.45, dist: 7.4, pipX: 1.25, pipZ: 0.45, pipDir: -Math.PI / 2 }] },
  { name: 'Nota', lines: NOTA_LINES,
    shots: [{ tx: -0.15, ty: 0.65, tz: 0.5, dist: 5.8, pipX: 1.25, pipZ: 0.45, pipDir: -Math.PI / 2 }] },
  { name: 'Pip', lines: ['Voy a cuidar el pueblo, papá. ¡Te lo prometo!'], equip: true,
    shots: [{ tx: 0.85, ty: 0.6, tz: 0.45, dist: 6.6, pipX: 1.25, pipZ: 0.45, pipDir: 0.25 }] },
];

let introScene = null, introCam = null, introSt = null;
let houseScene = null, houseCam = null, houseSt = null;

function setIntroShot(cam) {
  introCam.position.set(cam.tx, cam.ty + Math.sin(TILT) * cam.dist, cam.tz + Math.cos(TILT) * cam.dist);
  introCam.lookAt(cam.tx, cam.ty, cam.tz);
}

function startIntro() {
  if (S.mode !== 'title') return;
  Sound.init(); Sound.play('village');
  $('title').classList.add('hidden'); $('hud').classList.add('hidden'); $('pbtn').classList.add('hidden'); $('bossbar').classList.add('hidden');
  $('introskip').classList.remove('hidden'); $('dlg').classList.remove('hidden');
  introScene = new THREE.Scene();
  introScene.background = new THREE.Color(0x1c2032);
  introScene.environment = scene.environment;
  introScene.add(new THREE.HemisphereLight(0xfff4e0, 0x7c6854, 0.85));
  const dl = new THREE.DirectionalLight(0xffe9c2, 1.35);
  dl.position.set(-4, 9, 6); dl.castShadow = true; dl.shadow.mapSize.set(1024, 1024);
  Object.assign(dl.shadow.camera, { left: -6, right: 6, top: 6, bottom: -6, near: 1, far: 30 });
  dl.shadow.bias = -0.0004; dl.shadow.normalBias = 0.03;
  introScene.add(dl, dl.target);
  const casa = buildCasaPip(); introScene.add(casa);
  const parts = casa.userData.parts;
  parts.pip.sword.visible = false; parts.pip.shield.visible = false;
  parts.espada.visible = true; parts.escudo.visible = true;
  const s0 = INTRO_STEPS[0], sh0 = s0.shots[0];
  parts.pip.root.position.set(sh0.pipX, 0, sh0.pipZ);
  parts.pip.root.rotation.y = sh0.pipDir;
  introCam = new THREE.PerspectiveCamera(FOV, camera.aspect, 0.1, 100);
  introSt = { step: 0, line: 0, n: 0, fade: 0, fading: false, casa, parts, cam: { tx: sh0.tx, ty: sh0.ty, tz: sh0.tz, dist: sh0.dist }, walk: 0 };
  setIntroShot(introSt.cam);
  S.mode = 'intro'; pressed.clear();
  $('dlgname').textContent = s0.name; typeLine(s0.lines[0], 0);
}

function animateIntroPip(pip, shot, dt) {
  const t = timeU.value, sm = 1 - Math.exp(-14 * dt);
  const dx = shot.pipX - pip.root.position.x, dz = shot.pipZ - pip.root.position.z, d = hyp(dx, dz);
  if (d > 0.04) {
    const step = Math.min(d, 2.6 * dt);
    pip.root.position.x += dx / d * step; pip.root.position.z += dz / d * step;
    pip.root.rotation.y = turn(pip.root.rotation.y, Math.atan2(dx, dz), dt * 12);
    introSt.walk += dt * 12;
    const sw = Math.sin(introSt.walk);
    pip.legL.rotation.x = sw * 0.95; pip.legR.rotation.x = -sw * 0.95;
    pip.armL.rotation.x = -sw * 0.7; pip.armR.rotation.x = sw * 0.7;
    pip.body.position.y = Math.abs(sw) * 0.06; pip.body.rotation.x = 0.14;
    for (let i = 0; i < 2; i++) pip.tails[i].rotation.x = 1.0 + Math.sin(t * 5 + i * 1.3) * 0.2;
    pip.cape.rotation.x = 1.1;
  } else {
    pip.legL.rotation.x = lerp(pip.legL.rotation.x, 0, sm); pip.legR.rotation.x = lerp(pip.legR.rotation.x, 0, sm);
    pip.body.position.y = Math.sin(t * 2.2) * 0.012; pip.body.rotation.x = lerp(pip.body.rotation.x, 0, sm);
    pip.root.rotation.y = turn(pip.root.rotation.y, shot.pipDir, dt * 10);
    idlePose(pip, t);
  }
  pip.eyes.scale.y = lerp(pip.eyes.scale.y, t % 3.4 < 0.12 ? 0.15 : 1, 1 - Math.exp(-40 * dt));
}

function updateIntro(dt) {
  if (!introSt) return;
  const st = INTRO_STEPS[Math.min(introSt.step, INTRO_STEPS.length - 1)];
  const shot = st.shots[Math.min(introSt.line, st.shots.length - 1)];
  const k = 1 - Math.exp(-3.5 * dt);
  introSt.cam.tx = lerp(introSt.cam.tx, shot.tx, k);
  introSt.cam.ty = lerp(introSt.cam.ty, shot.ty, k);
  introSt.cam.tz = lerp(introSt.cam.tz, shot.tz, k);
  introSt.cam.dist = lerp(introSt.cam.dist, shot.dist, k);
  setIntroShot(introSt.cam);
  animateIntroPip(introSt.parts.pip, shot, dt);

  if (introSt.fading) {
    introSt.fade += dt;
    fadeEl.style.opacity = clamp(introSt.fade / FADE_T, 0, 1);
    if (introSt.fade >= FADE_T) finishIntro(true);
    return;
  }
  const line = st.lines[introSt.line];
  if (introSt.n < line.length) {
    const before = Math.floor(introSt.n);
    introSt.n = Math.min(line.length, introSt.n + dt * 50);
    if (Math.floor(introSt.n) > before) { typeLine(line, Math.floor(introSt.n)); if (Math.floor(introSt.n) % 3 === 0) sfx.blip(); }
  }
  if (pressed.has('interact') || pressed.has('attack')) {
    if (introSt.n < line.length) { introSt.n = line.length; typeLine(line, introSt.n); }
    else if (++introSt.line < st.lines.length) { introSt.n = 0; typeLine(st.lines[introSt.line], 0); }
    else if (++introSt.step >= INTRO_STEPS.length) {
      introSt.fading = true; introSt.fade = 0;
      $('dlg').classList.add('hidden'); $('introskip').classList.add('hidden');
    } else {
      const next = INTRO_STEPS[introSt.step];
      introSt.line = 0; introSt.n = 0;
      $('dlgname').textContent = next.name; typeLine(next.lines[0], 0);
      if (next.equip) {
        introSt.parts.espada.visible = false; introSt.parts.escudo.visible = false;
        introSt.parts.pip.sword.visible = true; introSt.parts.pip.shield.visible = true;
        sfx.acorn();
      }
    }
  }
}

function disposeIntro() {
  if (!introScene) return;
  introScene.traverse((o) => {
    if (o.geometry && !sharedRes(o.geometry)) o.geometry.dispose();
    for (const m of o.material ? (Array.isArray(o.material) ? o.material : [o.material]) : []) {
      if (!sharedRes(m)) { if (m.map && !sharedRes(m.map)) m.map.dispose(); m.dispose(); }
    }
  });
  introScene = introCam = introSt = null;
}

function finishIntro(fadeIn = false) {
  if (S.mode !== 'intro') return;
  $('dlg').classList.add('hidden'); $('introskip').classList.add('hidden');
  disposeIntro();
  startPlay(); saveGame();
  if (fadeIn) { S.fadeIn = FADE_T; fadeEl.style.opacity = 1; } else { S.fadeIn = 0; fadeEl.style.opacity = 0; }
}

function renderIntro() {
  if (!introScene || !introCam) return;
  postMat.uniforms.uMax.value = rt.height * 0.011 * 0.25;
  renderer.setRenderTarget(rt); renderer.render(introScene, introCam);
  renderer.setRenderTarget(null); renderer.render(postScene, postCam);
}

// ---- interior explorable de la casa de Pip (en la aldea) ----
const HOUSE_SOLIDS = [
  { x0: -2.76, x1: -1.32, z0: -2.1, z1: -0.02 },   // cama de papá y manta caída
  { x0: 1.64, x1: 2.76, z0: -2.1, z1: -0.02 },     // cama de Pip
  { x0: -0.94, x1: 0.94, z0: -0.1, z1: 1.0 },      // mesa central
];
const HOUSE_TARGETS = {
  note:   { kind: 'houseObj', label: 'Leer nota', x: -0.4, z: 0.68, maxD: 1.35, action: () => say('Nota', NOTA_LINES) },
  dadBed: { kind: 'houseObj', label: 'Mirar',     x: -2.1, z: -0.35, maxD: 1.25, action: () => say('Pip', [gemasEncendidas().length >= REGION_ORDER.length ? '¡La fuente ya está entera! Voy a ir a buscarlo.' : 'La cama de papá sigue vacía. Voy a encender las cuatro gemas.']) },
  pipBed: { kind: 'houseObj', label: 'Descansar', x: 2.2,  z: -0.35, maxD: 1.25, action: () => {
    const p = S.p;
    if (p.hp < p.maxHp) { p.hp = p.maxHp; sfx.heart(); updateHUD(); saveGame(); say('Pip', ['¡Qué buena siesta! Recuperaste toda la energía.']); }
    else say('Pip', ['Ya descansé bastante. ¡A explorar!']);
  } },
  exit:   { kind: 'houseObj', label: 'Salir',     x: 0,    z: 1.88, maxD: 0.85, action: () => exitHouse() },
};
function buildHouseInterior() {
  disposeHouse();
  houseScene = new THREE.Scene();
  houseScene.background = new THREE.Color(0x1c2032);
  houseScene.environment = scene.environment;
  houseScene.add(new THREE.HemisphereLight(0xfff4e0, 0x7c6854, 0.85));
  const dl = new THREE.DirectionalLight(0xffe9c2, 1.35);
  dl.position.set(-4, 9, 6); dl.castShadow = true; dl.shadow.mapSize.set(1024, 1024);
  Object.assign(dl.shadow.camera, { left: -6, right: 6, top: 6, bottom: -6, near: 1, far: 30 });
  dl.shadow.bias = -0.0004; dl.shadow.normalBias = 0.03;
  houseScene.add(dl, dl.target);
  const casa = buildCasaPip(); houseScene.add(casa);
  const parts = casa.userData.parts;
  parts.pip.root.visible = false; parts.espada.visible = false; parts.escudo.visible = false;
  const mat = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.03, 0.36), new THREE.MeshStandardMaterial({ color: 0xb9834f, roughness: 0.9 }));
  mat.position.set(0, 0.015, 1.92); mat.receiveShadow = true; houseScene.add(mat);
  if (S && S.flags && S.flags.panuelo) {
    const pan = buildPanueloProp(); pan.position.set(0.45, 0.805, 0.52); houseScene.add(pan);
  }
  if (S && S.flags && S.flags.brujula) {
    const br = buildBrujulaProp(); br.position.set(0.32, 0.805, 0.14); houseScene.add(br);
  }
  if (S && S.flags && S.flags.silbato) {
    const sb = buildSilbato(); sb.position.set(0.05, 0.805, 0.56); houseScene.add(sb);
  }
  if (S && S.flags && S.flags.hoja) {
    const hj = buildHojaProp(); hj.position.set(-0.22, 0.805, 0.25); houseScene.add(hj);
  }
  houseCam = new THREE.PerspectiveCamera(FOV, camera.aspect, 0.1, 100);
}
function disposeHouse() {
  if (!houseScene) return;
  if (S && S.p && S.p.root.parent === houseScene) world.add(S.p.root);
  houseScene.traverse((o) => {
    if (o.geometry && !sharedRes(o.geometry)) o.geometry.dispose();
    for (const m of o.material ? (Array.isArray(o.material) ? o.material : [o.material]) : []) {
      if (!sharedRes(m)) { if (m.map && !sharedRes(m.map)) m.map.dispose(); m.dispose(); }
    }
  });
  houseScene = houseCam = houseSt = null;
}
function enterHouse() {
  if (!S || S.inHouse || S.houseFade || S.mode !== 'play') return;
  S.houseFade = { t: 0, enter: true, done: false };
  sfx.door();
}
function exitHouse() {
  if (!S || !S.inHouse || S.houseFade || S.mode !== 'play') return;
  S.houseFade = { t: 0, enter: false, done: false };
  sfx.door();
}
function leaveHouseImmediate() {
  if (!S) { disposeHouse(); return; }
  if (houseScene && S.p && S.p.root.parent === houseScene) world.add(S.p.root);
  if (S.p) { S.p.root.position.set(S.p.x, 0, S.p.z); S.p.root.rotation.y = S.p.dir; }
  S.inHouse = false; S.houseFade = null; S.cam.snap = true;
  disposeHouse();
}
function stepHouseFade(dt) {
  const f = S.houseFade, p = S.p; if (!f) return;
  f.t += dt;
  if (!f.done && f.t >= FADE_T) {
    f.done = true;
    if (f.enter) {
      buildHouseInterior();
      houseScene.add(p.root);
      houseSt = { x: 0, z: 1.52, cool: 0.45 };
      p.x = S.start.x; p.z = S.start.z; p.dir = Math.PI; p.moving = false; p.dash = 0; p.atk = 0; p.blocking = false; p.blk = 0; p.kx = p.kz = 0;
      p.root.position.set(0, 0, 1.52); p.root.rotation.y = Math.PI;
      S.inHouse = true;
      houseCam.position.set(0, 0.35 + Math.sin(TILT) * 9.4, 0.05 + Math.cos(TILT) * 9.4);
      houseCam.lookAt(0, 0.35, 0.05);
    } else {
      world.add(p.root);
      p.x = S.start.x; p.z = S.start.z; p.dir = 0; p.kx = p.kz = 0; p.moving = false;
      p.root.position.set(p.x, 0, p.z); p.root.rotation.y = 0;
      S.inHouse = false; S.cam.snap = true; S.grace = 0.5;
      disposeHouse();
    }
    keys.clear(); pressed.clear(); tj.x = tj.z = 0; tj.b = false; input.mx = input.mz = 0; input.block = false;
  }
  fadeEl.style.opacity = f.done ? clamp(1 - (f.t - FADE_T) / FADE_T, 0, 1) : clamp(f.t / FADE_T, 0, 1);
  if (f.t >= FADE_T * 2) { S.houseFade = null; fadeEl.style.opacity = 0; }
}
function updateHouse(dt) {
  if (!houseSt || !houseCam) return;
  const p = S.p, r = p.r, mv = hyp(input.mx, input.mz) > 0.05;
  p.moving = mv; p.atk = 0; p.dash = 0; p.blocking = false; p.blk = 0;
  if (mv) {
    p.dir = Math.atan2(input.mx, input.mz);
    houseSt.x += input.mx * SPEED * 0.85 * dt;
    houseSt.z += input.mz * SPEED * 0.85 * dt;
  }
  houseSt.x = clamp(houseSt.x, -3.08, 3.08);
  houseSt.z = clamp(houseSt.z, -1.68, 1.82);
  for (const b of HOUSE_SOLIDS) {
    const cx = clamp(houseSt.x, b.x0, b.x1), cz = clamp(houseSt.z, b.z0, b.z1);
    const dx = houseSt.x - cx, dz = houseSt.z - cz, d = hyp(dx, dz);
    if (d < r) {
      if (d > 1e-5) { houseSt.x = cx + dx / d * r; houseSt.z = cz + dz / d * r; }
      else houseSt.z = b.z1 + r;
    }
  }
  houseSt.x = clamp(houseSt.x, -3.08, 3.08);
  houseSt.z = clamp(houseSt.z, -1.68, 1.82);
  p.root.position.set(houseSt.x, 0, houseSt.z);
  p.root.rotation.y = turn(p.root.rotation.y, p.dir, dt * 22);
  const tx = clamp(houseSt.x * 0.25, -0.7, 0.7), k = 1 - Math.exp(-8 * dt);
  houseCam.position.x = lerp(houseCam.position.x, tx, k);
  houseCam.position.y = 0.35 + Math.sin(TILT) * 9.4;
  houseCam.position.z = 0.05 + Math.cos(TILT) * 9.4;
  houseCam.lookAt(houseCam.position.x, 0.35, 0.05);
  houseSt.cool = Math.max(0, houseSt.cool - dt);
  if (houseSt.cool <= 0 && Math.abs(houseSt.x) < 0.65 && houseSt.z > 1.66 && input.mz > 0.35) { exitHouse(); return; }
  let best = null, bd = Infinity;
  for (const it of Object.values(HOUSE_TARGETS)) {
    const d = hyp(houseSt.x - it.x, houseSt.z - it.z);
    if (d < it.maxD && d < bd) { bd = d; best = it; }
  }
  if (best !== S.target) { S.target = best; $('bC').classList.toggle('hot', !!best); if (best) promptEl.innerHTML = ($('touch').classList.contains('hidden') ? '<b>E</b> ' : '') + best.label; }
  promptEl.classList.toggle('on', !!best);
  if (best && pressed.has('interact')) best.action();
}
function renderHouse() {
  if (!houseScene || !houseCam) return;
  postMat.uniforms.uMax.value = rt.height * 0.011 * 0.25;
  renderer.setRenderTarget(rt); renderer.render(houseScene, houseCam);
  renderer.setRenderTarget(null); renderer.render(postScene, postCam);
}
