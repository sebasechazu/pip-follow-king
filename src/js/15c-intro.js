// ============================================================
//  INTRO EN LA CASA DE PIP (solo en "Nueva partida", salteable)
// ============================================================
const INTRO_STEPS = [
  { name: 'Narrador', lines: ['Una mañana, Pip se despertó…', '…y la cama de papá estaba vacía.'],
    shots: [{ tx: 0, ty: 0.4, tz: 0, dist: 12.2, pipX: 2.25, pipZ: 0.65, pipDir: -1.9 }, { tx: -1.7, ty: 0.4, tz: -0.6, dist: 8.6, pipX: 2.1, pipZ: 0.6, pipDir: -1.8 }] },
  { name: 'Pip', lines: ['¿Papá? ¿Dónde estás?', '¡Dejó su espada y su escudo! Y una nota.'],
    shots: [{ tx: -0.2, ty: 0.45, tz: -0.2, dist: 10.2, pipX: 1.55, pipZ: 0.45, pipDir: -Math.PI / 2 }, { tx: 0.1, ty: 0.5, tz: 0.45, dist: 7.4, pipX: 1.25, pipZ: 0.45, pipDir: -Math.PI / 2 }] },
  { name: 'Nota', lines: ['"Pip: cuidá del pueblo.', 'No me busques hasta que la fuente esté entera.', 'Te quiero mucho. Papá."'],
    shots: [{ tx: -0.15, ty: 0.65, tz: 0.5, dist: 5.8, pipX: 1.25, pipZ: 0.45, pipDir: -Math.PI / 2 }] },
  { name: 'Pip', lines: ['Voy a cuidar el pueblo, papá. ¡Te lo prometo!'], equip: true,
    shots: [{ tx: 0.85, ty: 0.6, tz: 0.45, dist: 6.6, pipX: 1.25, pipZ: 0.45, pipDir: 0.25 }] },
];

let introScene = null, introCam = null, introSt = null;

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
