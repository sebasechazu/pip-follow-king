// ---- boss: King Gloomcrown ----
// Pattern: slam (crouch -> leap onto your spot -> tired) -> spore volley (spin -> 3 rings -> tired) -> repeat.
// He can only be hurt while idle or tired. At half health he summons two toads once.
function makeBoss(scr) {
  const m = buildToadKing();
  const b = { ...m, isBoss: true, scr, x: scr.ox + 11.5, z: scr.oz + 7.5, r: 1.15, hp: 12, maxHp: 12, dir: -Math.PI / 2, state: 'intro', sub: 0, t: 1.8, next: 'slam', summoned: false, duel: false, flash: 0, vuln: false, dead: false, y: 0, kx: 0, kz: 0, tx: 0, tz: 0, sx: 0, sz: 0, volleys: 0 };
  b.mark = new THREE.Mesh(RING_GEO, new THREE.MeshBasicMaterial({ color: 0xff3b5c, transparent: true, opacity: 0.85, depthWrite: false, side: THREE.DoubleSide }));
  b.mark.rotation.x = -Math.PI / 2; b.mark.visible = false; world.add(b.mark);
  m.root.position.set(b.x - scr.ox, 0, b.z - scr.oz); m.root.rotation.y = b.dir; scr.group.add(m.root);
  b.name = BOSSES.rey.name; b.talk = true;   // only the king can be talked to
  b.update = (dt) => updateBoss(b, dt); b.idle = () => idleBoss(b); b.hit = (dmg) => hitBoss(b, dmg);
  return b;
}

// ---- second boss: Baron Cornamusgo, the bull ----
// Pattern: faces Pip -> 0.8 s warning (shaking, ring ahead of him) -> straight charge. He can only be hurt while stunned against a wall (2 s)
// or resting after a charge that ran out (0.8 s). At half health he charges faster and chains two charges. A charge that connects does 2 and
// throws Pip along the charge: the shield keeps the damage off and halves the throw, but it does not stop him (unlike the common ram).
function makeBaron(scr) {
  const m = buildBull();
  const b = { ...m, isBoss: true, scr, x: scr.ox + 11.5, z: scr.oz + 7.5, r: 1.15, hp: 12, maxHp: 12, dir: Math.PI / 2, state: 'intro', sub: 0, t: 1.4, chain: 0, flash: 0, vuln: false, dead: false, y: 0, kx: 0, kz: 0, cx: 0, cz: 1 };
  b.mark = new THREE.Mesh(RING_GEO, new THREE.MeshBasicMaterial({ color: 0xffa62b, transparent: true, opacity: 0.85, depthWrite: false, side: THREE.DoubleSide }));
  b.mark.rotation.x = -Math.PI / 2; b.mark.visible = false; world.add(b.mark);
  m.root.position.set(b.x - scr.ox, 0, b.z - scr.oz); m.root.rotation.y = b.dir; scr.group.add(m.root);
  b.name = BOSSES.baron.name;
  b.update = (dt) => updateBaron(b, dt); b.idle = () => idleBoss(b); b.hit = (dmg) => hitBaron(b, dmg);
  return b;
}
function updateBaron(b, dt) {
  const p = S.p, scr = S.screen, t = timeU.value;
  b.flash = Math.max(0, b.flash - dt); b.vuln = false;
  const dx = p.x - b.x, dz = p.z - b.z, d = hyp(dx, dz) || 1;
  const X0 = scr.ox + 1 + b.r + 0.05, X1 = scr.ox + SW - 1 - b.r - 0.05, Z0 = scr.oz + 1 + b.r + 0.05, Z1 = scr.oz + SH - 1 - b.r - 0.05;   // never into the opening tile, never out of the room
  if (b.state === 'dying') {
    b.t -= dt; b.g.rotation.y += dt * 12; b.g.scale.setScalar(Math.max(0.01, b.t / 1.2));
    if (Math.random() < 0.6) burst(b.x + (Math.random() - 0.5) * 1.6, 0.4 + Math.random() * 1.2, b.z + (Math.random() - 0.5) * 1.6, Math.random() < 0.5 ? 0xa8d15a : 0xe3b866, 2, 3);
    if (b.t <= 0) { scr.group.remove(b.root); world.remove(b.mark); b.mark.material.dispose(); scr.boss = null; }
    return;
  }
  b.t -= dt;
  const fast = b.hp <= b.maxHp / 2, sp = fast ? 13 : 10;
  if (b.state === 'intro') { if (b.t <= 0) { b.state = 'idle'; b.t = 0.8; } }
  else if (b.state === 'idle') {
    b.dir = turn(b.dir, Math.atan2(dx, dz), dt * 4);
    if (b.t <= 0 && !p.dead) { b.state = 'warn'; b.t = 0.8; b.chain = fast ? 1 : 0; sfx.windup(); }
  } else if (b.state === 'warn') {
    if (b.t > 0.25) { b.dir = turn(b.dir, Math.atan2(dx, dz), dt * 8); b.cx = Math.sin(b.dir); b.cz = Math.cos(b.dir); }   // tracks Pip, then commits to a line
    b.g.position.x = Math.sin(t * 70) * 0.05;
    if (b.t <= 0) { b.state = 'charge'; b.t = 1.5; b.g.position.x = 0; sfx.jump(); }
  } else if (b.state === 'charge') {
    const ox = b.x, oz = b.z;
    moveEnt(b, b.cx * sp * dt, b.cz * sp * dt);
    b.x = clamp(b.x, X0, X1); b.z = clamp(b.z, Z0, Z1);
    if (d < b.r + p.r + 0.05) {   // p.kx/p.kz decay at 9/s: the impulse is the distance in tiles; moveEnt keeps Pip out of solids
      const res = hurtPlayer(2, b.x, b.z);
      if (res !== 'none') { const k = res === 'blocked' ? 12 : 27; p.kx = b.cx * k; p.kz = b.cz * k; }
    }
    const wall = hyp(b.x - ox, b.z - oz) < sp * dt * 0.5;
    if (wall || b.t <= 0) {
      if (wall) { S.shake = Math.max(S.shake, 0.4); sfx.slam(); burst(b.x + b.cx * 1.1, 0.4, b.z + b.cz * 1.1, 0xffffff, 8, 3); }
      if (b.chain > 0) { b.chain--; b.state = 'warn'; b.t = 0.45; sfx.windup(); }   // second phase: straight into another charge
      else { b.state = wall ? 'stun' : 'rest'; b.t = wall ? 2.0 : 0.8; }
    }
  } else {   // stun / rest: the only window where he can be hurt
    b.vuln = true; b.g.rotation.z = Math.sin(t * 12) * 0.14;
    if (b.t <= 0) { b.state = 'idle'; b.t = fast ? 0.5 : 0.8; b.g.rotation.z = 0; }
  }
  if (d < b.r + p.r + 0.01) {   // his body is solid: slide the player around it so they are never pinned in a corner
    const R = b.r + p.r + 0.01, ux = dx / d, uz = dz / d;
    for (const a of [0, 0.5, -0.5, 1.05, -1.05, 1.57, -1.57]) {
      const c = Math.cos(a), s = Math.sin(a), tx = b.x + (ux * c - uz * s) * R, tz = b.z + (ux * s + uz * c) * R;
      if (freeAt(tx, tz, p.r)) { const k = Math.min(1, 0.12 / Math.max(1e-4, hyp(tx - p.x, tz - p.z))); moveEnt(p, (tx - p.x) * k, (tz - p.z) * k); break; }
    }
  }
  const sy = b.state === 'warn' ? 0.86 + 0.04 * Math.sin(t * 40) : b.state === 'charge' ? 0.9 : b.state === 'stun' || b.state === 'rest' ? 0.88 + 0.04 * Math.sin(t * 6) : 1;
  b.g.scale.set(1 / Math.sqrt(sy), sy, 1 / Math.sqrt(sy));
  const up = b.state === 'warn' ? 0.6 : b.state === 'charge' ? 1.2 : 0;   // arms: paws the ground, then lowers the horns
  b.armL.rotation.x = b.armR.rotation.x = lerp(b.armL.rotation.x, -up, 1 - Math.exp(-10 * dt));
  b.armL.rotation.z = -0.4 - up * 0.15; b.armR.rotation.z = 0.4 + up * 0.15;
  b.head.rotation.x = lerp(b.head.rotation.x, b.state === 'warn' ? 0.3 : b.state === 'charge' ? 0.6 : b.state === 'stun' ? 0.4 : 0, 1 - Math.exp(-10 * dt));   // lowers the horns to warn, to charge and when stunned
  b.crown.rotation.z = Math.sin(t * 5) * 0.06 + (b.state === 'charge' ? Math.sin(t * 20) * 0.12 : 0);
  b.mouth.scale.y = b.state === 'warn' || b.state === 'charge' ? 1.6 + Math.sin(t * 22) * 0.6 : 1;
  b.eyes.scale.y = lerp(b.eyes.scale.y, t % 3.1 < 0.12 ? 0.15 : 1, 0.5);
  b.root.position.set(b.x - scr.ox, 0, b.z - scr.oz); b.root.rotation.y = turn(b.root.rotation.y, b.dir, dt * 6);
  glow(b.mats, b.flash > 0 ? 0xffffff : 0x000000, b.flash > 0 ? 0.9 : 0);
  if (b.flash <= 0) { b.capM.material.emissive.setHex(0xffd23c); b.capM.material.emissiveIntensity = b.vuln ? 0.22 + 0.18 * Math.sin(t * 9) : 0; }
  b.mark.visible = b.state === 'warn' || b.state === 'charge';   // where he is about to go
  if (b.mark.visible) { b.mark.position.set(b.x + b.cx * 2.2, 0.1, b.z + b.cz * 2.2); b.mark.scale.setScalar(1.5 + 0.12 * Math.sin(t * 18)); }
  $('bossfill').style.width = Math.max(0, b.hp / b.maxHp * 100) + '%';
}
function hitBaron(b, dmg) {
  damageEnemy(b, dmg, 0, 0, true);
  $('bossfill').style.width = Math.max(0, b.hp / b.maxHp * 100) + '%';
  if (b.dead) {   // the prize is given on the final blow, so leaving the room mid-animation cannot lose it
    const p = S.p;
    b.state = 'dying'; b.t = 1.2; b.mark.visible = false; sfx.roar(); S.shake = 0.7;
    S.flags.ramDead = true; p.maxHp += 2; p.hp = p.maxHp; sfx.heart(); toast('¡Obtuviste un contenedor de corazón!');
    $('bossbar').classList.add('hidden');
    setLook(b.scr); Sound.play(THEMES[b.scr.kind].song);   // the room is an ordinary dungeon again
    saveGame();
  }
}

// ---- boss 3: Escorpión de las dunas (Pirámide, Este) ----
// Se entierra y sale debajo de Pip (avisa con anillo en el piso), clava la cola y queda trabado (vulnerable 2,6 s).
// Al 50 % de vida arma tormenta de arena entre ciclos.
function makeEscorpion(scr) {
  const m = buildEscorpion();
  m.ring.visible = false;
  const b = { ...m, isBoss: true, scr, x: scr.ox + 10.5, z: scr.oz + 6.5, r: 1.2, hp: 16, maxHp: 16, dir: 0, state: 'intro', sub: 0, t: 1.2, next: 'burrow', stormCd: 0, stormAngle: 0, duel: false, flash: 0, vuln: false, dead: false, y: 0, kx: 0, kz: 0, tx: 0, tz: 0 };
  b.mark = new THREE.Mesh(RING_GEO, new THREE.MeshBasicMaterial({ color: 0xf2a03d, transparent: true, opacity: 0.9, depthWrite: false, side: THREE.DoubleSide }));
  b.mark.rotation.x = -Math.PI / 2; b.mark.visible = false; world.add(b.mark);
  m.root.position.set(b.x - scr.ox, 0, b.z - scr.oz); m.root.rotation.y = b.dir; scr.group.add(m.root);
  b.name = BOSSES.escorpion.name; b.talk = true;
  b.update = (dt) => updateEscorpion(b, dt);
  b.idle = () => { b.pose(timeU.value, { on: false, t: 0 }); b.eyes.scale.y = timeU.value % 3.1 < 0.12 ? 0.15 : 1; };
  b.hit = (dmg) => hitEscorpion(b, dmg);
  return b;
}
function updateEscorpion(b, dt) {
  const p = S.p, scr = S.screen, t = timeU.value;
  b.flash = Math.max(0, b.flash - dt); b.vuln = false;
  const dx = p.x - b.x, dz = p.z - b.z, d = hyp(dx, dz) || 1;
  const X0 = scr.ox + 2.3, X1 = scr.ox + SW - 2.3, Z0 = scr.oz + 2.3, Z1 = scr.oz + SH - 2.3;
  if (b.state === 'dying') {
    b.t -= dt; b.g.rotation.y += dt * 12; b.g.scale.setScalar(Math.max(0.01, b.t / 2.2));
    if (Math.random() < 0.6) burst(b.x + (Math.random() - 0.5) * 1.6, 0.4 + Math.random() * 1.2, b.z + (Math.random() - 0.5) * 1.6, Math.random() < 0.5 ? 0xf2a03d : 0xdcb46a, 2, 3);
    if (b.t <= 0) { scr.group.remove(b.root); world.remove(b.mark); b.mark.material.dispose(); scr.boss = null; guardianReward('este', !!b.duel, true); }
    return;
  }
  b.t -= dt;
  const phase2 = b.hp <= b.maxHp / 2;
  let poseArg = { on: false, t: 0 };
  if (b.state === 'intro') {
    if (b.t <= 0) { b.state = 'idle'; b.t = 0.85; }
  } else if (b.state === 'idle') {
    b.dir = turn(b.dir, Math.atan2(dx, dz), dt * 4.5);
    if (b.t <= 0 && !p.dead) {
      if (phase2 && b.stormCd <= 0) { b.state = 'storm'; b.sub = 0; b.t = 0.6; b.stormCd = 2; sfx.roar(); toast('¡Tormenta de arena!'); }
      else { b.stormCd = Math.max(0, b.stormCd - 1); b.state = b.next; b.next = b.next === 'burrow' ? 'sting' : 'burrow'; b.sub = 0; b.t = b.state === 'burrow' ? 0.55 : 0.65; sfx.windup(); }
    }
  } else if (b.state === 'burrow') {
    if (b.sub === 0) {
      b.y = -2.2 * clamp(1 - b.t / 0.55, 0, 1);
      if (Math.random() < 0.5) burst(b.x, 0.15, b.z, 0xdcb46a, 1, 2.2);
      if (b.t <= 0) { b.sub = 1; b.t = 1.25; b.root.visible = false; b.tx = clamp(p.x, X0, X1); b.tz = clamp(p.z, Z0, Z1); }
    } else if (b.sub === 1) {
      if (b.t > 0.35) { b.tx = clamp(p.x, X0, X1); b.tz = clamp(p.z, Z0, Z1); }
      if (b.t <= 0) {
        b.sub = 2; b.t = 0.5; b.root.visible = true; b.x = b.tx; b.z = b.tz; b.y = 0;
        b.dir = Math.atan2(p.x - b.x, p.z - b.z);
        S.shake = 0.55; sfx.slam(); ringFx(b.x, b.z, 2.5, 0xf2a03d); burst(b.x, 0.3, b.z, 0xdcb46a, 14, 4);
        if (hyp(p.x - b.x, p.z - b.z) < 2.2) hurtPlayer(2, b.x, b.z, true);
      }
    } else {
      b.dir = turn(b.dir, Math.atan2(dx, dz), dt * 6);
      if (b.t <= 0) { b.state = 'sting'; b.sub = 0; b.t = 0.6; sfx.windup(); }
    }
  } else if (b.state === 'sting') {
    if (b.sub === 0) {
      b.dir = turn(b.dir, Math.atan2(dx, dz), dt * 6);
      poseArg = { on: true, t: 0.2 * clamp(1 - b.t / 0.65, 0, 1) };
      if (b.t <= 0) { b.sub = 1; b.t = 0.2; }
    } else if (b.sub === 1) {
      poseArg = { on: true, t: 0.25 + 0.2 * clamp(1 - b.t / 0.2, 0, 1) };
      if (b.t <= 0) {
        b.sub = 2; b.t = 2.6; sfx.slam(); S.shake = 0.35;
        const sx = b.x + Math.sin(b.dir) * 1.7, sz = b.z + Math.cos(b.dir) * 1.7;
        ringFx(sx, sz, 1.5, 0xff5a2e); burst(sx, 0.25, sz, 0xf2a03d, 8, 3);
        if (hyp(p.x - sx, p.z - sz) < 1.45) hurtPlayer(2, b.x, b.z, false);
      }
    } else {
      b.vuln = true;
      poseArg = { on: true, t: 0.6 };
      b.g.rotation.z = Math.sin(t * 10) * 0.05;
      if (b.t <= 0) { b.g.rotation.z = 0; b.state = 'idle'; b.t = phase2 ? 0.55 : 0.8; }
    }
  } else if (b.state === 'storm') {
    if (b.sub === 0) {
      if (b.t <= 0) { b.sub = 1; b.t = 2.6; b.stormAngle = 0; b.volleys = 0; }
    } else if (b.sub === 1) {
      b.dir += dt * 7; b.stormAngle -= dt * 0.65;
      if (b.stormAngle <= 0) {
        b.stormAngle = 0.65; b.volleys++;
        for (let k = 0; k < 8; k++) { const a = b.volleys * 0.4 + k / 8 * TAU; shoot(b.x + Math.sin(a) * 1.2, b.z + Math.cos(a) * 1.2, a, 4.2, 0.2, 1, 0xe6cb96); }
        burst(b.x, 0.7, b.z, 0xe6cb96, 8, 3.5); sfx.shoot();
      }
      if (b.t <= 0) { b.sub = 2; b.t = 1.6; }
    } else {
      b.vuln = true;
      b.g.rotation.z = Math.sin(t * 12) * 0.1;
      if (b.t <= 0) { b.g.rotation.z = 0; b.state = 'idle'; b.t = 0.7; }
    }
  }
  if (b.root.visible && b.y > -0.5 && d < b.r + p.r + 0.01) {
    const R = b.r + p.r + 0.01, ux = dx / d, uz = dz / d;
    for (const a of [0, 0.5, -0.5, 1.05, -1.05, 1.57, -1.57]) {
      const c = Math.cos(a), s = Math.sin(a), tx = b.x + (ux * c - uz * s) * R, tz = b.z + (ux * s + uz * c) * R;
      if (freeAt(tx, tz, p.r)) { const k = Math.min(1, 0.12 / Math.max(1e-4, hyp(tx - p.x, tz - p.z))); moveEnt(p, (tx - p.x) * k, (tz - p.z) * k); break; }
    }
    if (b.state !== 'sting' || b.sub !== 2) hurtPlayer(1, b.x, b.z);
  }
  b.pose(t, poseArg);
  b.ring.visible = false;
  b.eyes.scale.y = lerp(b.eyes.scale.y, t % 3.1 < 0.12 ? 0.15 : 1, 0.5);
  b.root.position.set(b.x - scr.ox, b.y, b.z - scr.oz); b.root.rotation.y = turn(b.root.rotation.y, b.dir, dt * 8);
  glow(b.mats, b.flash > 0 ? 0xffffff : 0x000000, b.flash > 0 ? 0.9 : 0);
  if (b.flash <= 0) { b.mats[0].emissive.setHex(0xffd23c); b.mats[0].emissiveIntensity = b.vuln ? 0.25 + 0.18 * Math.sin(t * 9) : 0; }
  b.mark.visible = b.state === 'burrow' && b.sub === 1;
  if (b.mark.visible) { b.mark.position.set(b.tx, 0.1, b.tz); b.mark.scale.setScalar(2.2 + 0.15 * Math.sin(t * 20)); }
  $('bossfill').style.width = Math.max(0, b.hp / b.maxHp * 100) + '%';
}
function hitEscorpion(b, dmg) {
  damageEnemy(b, dmg, 0, 0, true);
  $('bossfill').style.width = Math.max(0, b.hp / b.maxHp * 100) + '%';
  if (b.dead) {
    b.state = 'dying'; b.t = 2.2; b.mark.visible = false; b.root.visible = true; b.y = 0; sfx.roar(); S.shake = 0.7;
    S.flags.escorpionDead = true; S.flags.ambar = true;
    if (b.duel) grantPacifico('este');
    $('bossbar').classList.add('hidden');
    setLook(b.scr); Sound.play(THEMES[b.scr.kind].song);
    for (const e of S.screen.enemies) if (!e.dead) damageEnemy(e, 99, 0, 0, false);
    for (const q of S.proj) q.life = 0;
    saveGame();
  }
}

function makeOso(scr) {
  const m = buildOso();
  if (m.ice) m.ice.visible = false;
  if (m.sh) m.sh.visible = false;
  const x = scr.ox + SW / 2, z = scr.oz + 4.8;
  m.root.position.set(x - scr.ox, 0, z - scr.oz); scr.group.add(m.root);
  const mark = new THREE.Mesh(new THREE.RingGeometry(0.6, 0.78, 32), new THREE.MeshBasicMaterial({ color: 0xbfe9ff, transparent: true, opacity: 0.9, depthWrite: false }));
  mark.rotation.x = -Math.PI / 2; mark.position.set(x, 0.1, z); mark.visible = false; world.add(mark);
  const b = { ...m, scr, name: 'OSO DE LA MONTAÑA', x, z, y: 0, r: 1.15, hp: 16, maxHp: 16, dir: 0, flash: 0, dead: false, state: 'intro', sub: 0, t: 0.8, vuln: false, duel: false, icicles: [], mark };
  b.update = (dt) => updOso(b, dt);
  b.idle = () => idleOso(b);
  b.hit = (dmg) => hitOso(b, dmg);
  b.talk = () => !b.duel && regionPeaceReady('oeste');
  return b;
}
function idleOso(b) {
  b.pose(timeU.value, { on: false, t: 0 });
  b.eyes.scale.y = timeU.value % 3.1 < 0.12 ? 0.15 : 1;
}
function clearOsoIcicles(b) {
  for (const ic of b.icicles) { b.scr.group.remove(ic.grp); ic.sh.material.dispose(); }
  b.icicles.length = 0;
}
function spawnOsoIcicle(b, wx, wz) {
  const grp = new THREE.Group(); grp.position.set(wx - b.scr.ox, 0, wz - b.scr.oz);
  const cone = piece(partGeo('osoEstalactita'), b.mats[0], 0, 7.5, 0);
  cone.position.y = 5.5;
  const shM = new THREE.MeshBasicMaterial({ color: 0x0a1420, transparent: true, opacity: 0.55, depthWrite: false });
  const sh = new THREE.Mesh(BAT_SHADOW_GEO, shM);
  sh.rotation.x = -Math.PI / 2; sh.position.y = 0.02; sh.scale.setScalar(0.5);
  grp.add(cone, sh); b.scr.group.add(grp);
  b.icicles.push({ grp, cone, sh, wx, wz, t: 1.15, maxT: 1.15 });
}
function updOso(b, dt) {
  const p = S.p, scr = S.screen, t = timeU.value;
  b.flash = Math.max(0, b.flash - dt); b.vuln = false;
  const dx = p.x - b.x, dz = p.z - b.z, d = hyp(dx, dz) || 1;
  const X0 = scr.ox + 2.4, X1 = scr.ox + SW - 2.4, Z0 = scr.oz + 2.4, Z1 = scr.oz + SH - 2.4;
  if (b.state === 'dying') {
    clearOsoIcicles(b);
    b.t -= dt; b.g.rotation.y += dt * 11; b.g.scale.setScalar(Math.max(0.01, b.t / 2.2));
    if (Math.random() < 0.6) burst(b.x + (Math.random() - 0.5) * 1.6, 0.4 + Math.random() * 1.2, b.z + (Math.random() - 0.5) * 1.6, Math.random() < 0.5 ? 0x8fd8ff : 0xffffff, 2, 3);
    if (b.t <= 0) { scr.group.remove(b.root); world.remove(b.mark); b.mark.material.dispose(); scr.boss = null; guardianReward('oeste', false, true); }
    return;
  }
  for (let i = b.icicles.length - 1; i >= 0; i--) {
    const ic = b.icicles[i]; ic.t -= dt;
    const u = clamp(1 - ic.t / ic.maxT, 0, 1);
    ic.cone.position.y = lerp(5.5, -1.3, u * u);
    ic.sh.scale.setScalar(lerp(0.45, 1.35, u));
    if (ic.t <= 0) {
      sfx.hit(); burst(ic.wx, 0.25, ic.wz, 0xbfe9ff, 7, 2.8);
      if (hyp(p.x - ic.wx, p.z - ic.wz) < 1.0) hurtPlayer(2, ic.wx, ic.wz, false);
      if (b.state !== 'stun' && hyp(b.x - ic.wx, b.z - ic.wz) < 1.65) {
        b.state = 'stun'; b.sub = 0; b.t = 3.2; sfx.bonk(); S.shake = 0.35;
        burst(b.x, 1.4, b.z, 0xbfe9ff, 10, 3.2);
      }
      scr.group.remove(ic.grp); ic.sh.material.dispose(); b.icicles.splice(i, 1);
    }
  }
  b.t -= dt;
  const phase2 = b.hp <= b.maxHp / 2;
  let poseArg = { on: false, t: 0 };
  if (b.state === 'intro') { if (b.t <= 0) { b.state = 'idle'; b.t = 0.8; } }
  else if (b.state === 'idle' || b.state === 'chase') {
    b.dir = turn(b.dir, Math.atan2(dx, dz), dt * 4);
    const sp = (b.state === 'chase' ? 2.6 : 1.7) * (phase2 ? 1.2 : 1);
    if (d > 1.2) { b.x = clamp(b.x + Math.sin(b.dir) * sp * dt, X0, X1); b.z = clamp(b.z + Math.cos(b.dir) * sp * dt, Z0, Z1); }
    if (b.t <= 0) { b.state = 'stomp'; b.sub = 0; b.t = 0.55; sfx.roar(); }
  } else if (b.state === 'stomp') {
    if (b.sub === 0) {
      b.dir = turn(b.dir, Math.atan2(dx, dz), dt * 5);
      poseArg = { on: true, t: 0.5 * clamp(1 - b.t / 0.55, 0, 1) };
      if (b.t <= 0) { b.sub = 1; b.t = 0.35; }
    } else if (b.sub === 1) {
      poseArg = { on: true, t: 1.6 + 0.3 * clamp(1 - b.t / 0.35, 0, 1) };
      if (b.t <= 0) {
        b.sub = 2; b.t = 0.9; sfx.slam(); S.shake = 0.5;
        ringFx(b.x, b.z, 2.2, 0xdff4ff); burst(b.x, 0.25, b.z, 0xe9f1fc, 10, 3.2);
        if (d < 2.2) hurtPlayer(2, b.x, b.z, false);
        const n = phase2 ? 5 : 3;
        spawnOsoIcicle(b, clamp(p.x, X0, X1), clamp(p.z, Z0, Z1));
        for (let i = 1; i < n; i++) spawnOsoIcicle(b, lerp(X0, X1, Math.random()), lerp(Z0, Z1, Math.random()));
      }
    } else {
      poseArg = { on: true, t: 2.0 + 0.9 * clamp(1 - b.t / 0.9, 0, 1) };
      if (b.t <= 0) { b.state = 'chase'; b.t = phase2 ? 2.0 : 2.5; }
    }
  } else if (b.state === 'stun') {
    b.vuln = true;
    b.g.rotation.z = Math.sin(t * 10) * 0.07;
    if (b.t <= 0) { b.g.rotation.z = 0; b.state = 'idle'; b.t = 0.8; }
  }
  if (d < b.r + p.r + 0.01) {
    const R = b.r + p.r + 0.01, ux = dx / d, uz = dz / d;
    for (const a of [0, 0.5, -0.5, 1.05, -1.05, 1.57, -1.57]) {
      const c = Math.cos(a), s = Math.sin(a), tx = b.x + (ux * c - uz * s) * R, tz = b.z + (ux * s + uz * c) * R;
      if (freeAt(tx, tz, p.r)) { const k = Math.min(1, 0.12 / Math.max(1e-4, hyp(tx - p.x, tz - p.z))); moveEnt(p, (tx - p.x) * k, (tz - p.z) * k); break; }
    }
    if (b.state !== 'stun') hurtPlayer(1, b.x, b.z);
  }
  b.pose(t, poseArg);
  b.eyes.scale.y = lerp(b.eyes.scale.y, t % 3.1 < 0.12 ? 0.15 : 1, 0.5);
  b.root.position.set(b.x - scr.ox, 0, b.z - scr.oz); b.root.rotation.y = turn(b.root.rotation.y, b.dir, dt * 6);
  glow(b.mats, b.flash > 0 ? 0xffffff : 0x000000, b.flash > 0 ? 0.9 : 0);
  if (b.flash <= 0) { b.mats[0].emissive.setHex(0xffd23c); b.mats[0].emissiveIntensity = b.vuln ? 0.25 + 0.18 * Math.sin(t * 9) : 0; }
  $('bossfill').style.width = Math.max(0, b.hp / b.maxHp * 100) + '%';
}
function hitOso(b, dmg) {
  damageEnemy(b, dmg, 0, 0, true);
  $('bossfill').style.width = Math.max(0, b.hp / b.maxHp * 100) + '%';
  if (b.dead) {
    clearOsoIcicles(b);
    b.state = 'dying'; b.t = 2.2; b.mark.visible = false; sfx.roar(); S.shake = 0.7;
    S.flags.osoDead = true;
    if (b.duel) grantPacifico('oeste');
    $('bossbar').classList.add('hidden');
    setLook(b.scr); Sound.play(THEMES[b.scr.kind].song);
    for (const e of S.screen.enemies) if (!e.dead) damageEnemy(e, 99, 0, 0, false);
    for (const q of S.proj) q.life = 0;
    saveGame();
  }
}

function makeCangrejo(scr) {
  const m = buildCangrejo();
  const x = scr.ox + SW / 2, z = scr.oz + 6.5;
  m.root.position.set(x - scr.ox, 0, z - scr.oz); scr.group.add(m.root);
  const mark = new THREE.Mesh(new THREE.RingGeometry(0.6, 0.78, 32), new THREE.MeshBasicMaterial({ color: 0x2f7fe0, transparent: true, opacity: 0.9, depthWrite: false }));
  mark.rotation.x = -Math.PI / 2; mark.position.set(x, 0.1, z); mark.visible = false; world.add(mark);
  const tideMesh = new THREE.Mesh(new THREE.PlaneGeometry(SW - 2, SH - 2), new THREE.MeshBasicMaterial({ color: 0x2f7fe0, transparent: true, opacity: 0.42, depthWrite: false }));
  tideMesh.rotation.x = -Math.PI / 2; tideMesh.position.set(SW / 2, 0.22, SH / 2); tideMesh.visible = false; scr.group.add(tideMesh);
  const b = { ...m, scr, name: 'CANGREJO DE LA FORTALEZA', x, z, y: 0, r: 1.25, hp: 16, maxHp: 16, dir: 0, flash: 0, dead: false, state: 'intro', sub: 0, t: 0.8, tideCd: 5.5, volleys: 0, vuln: false, duel: false, mark, tideMesh };
  b.update = (dt) => updCangrejo(b, dt);
  b.idle = () => idleCangrejo(b);
  b.hit = (dmg) => hitCangrejo(b, dmg);
  b.talk = () => !b.duel && regionPeaceReady('sur');
  return b;
}
function idleCangrejo(b) {
  b.pose(timeU.value, { on: false, t: 0 });
  b.eyes.scale.y = timeU.value % 3.1 < 0.12 ? 0.15 : 1;
}
function updCangrejo(b, dt) {
  const p = S.p, scr = S.screen, t = timeU.value;
  b.flash = Math.max(0, b.flash - dt); b.vuln = false;
  const dx = p.x - b.x, dz = p.z - b.z, d = hyp(dx, dz) || 1;
  const X0 = scr.ox + 2.5, X1 = scr.ox + SW - 2.5, Z0 = scr.oz + 2.5, Z1 = scr.oz + SH - 2.5;
  if (b.state === 'dying') {
    b.tideMesh.visible = false;
    b.t -= dt; b.g.rotation.y += dt * 11; b.g.scale.setScalar(Math.max(0.01, b.t / 2.2));
    if (Math.random() < 0.6) burst(b.x + (Math.random() - 0.5) * 1.6, 0.4 + Math.random() * 1.2, b.z + (Math.random() - 0.5) * 1.6, Math.random() < 0.5 ? 0x2f7fe0 : 0xff8f6e, 2, 3);
    if (b.t <= 0) { scr.group.remove(b.root); scr.group.remove(b.tideMesh); b.tideMesh.material.dispose(); world.remove(b.mark); b.mark.material.dispose(); scr.boss = null; guardianReward('sur', false, true); }
    return;
  }
  b.t -= dt; b.tideCd -= dt;
  const phase2 = b.hp <= b.maxHp / 2;
  let poseArg = { on: true, t: 0.4 };
  if (b.state === 'intro') { poseArg = { on: false, t: 0 }; if (b.t <= 0) { b.state = 'chase'; b.t = 1.6; } }
  else if (b.state === 'chase') {
    b.dir = turn(b.dir, Math.atan2(dx, dz), dt * (phase2 ? 2.1 : 1.55));
    const sp = phase2 ? 2.2 : 1.6;
    if (d > 1.3) { b.x = clamp(b.x + Math.sin(b.dir) * sp * dt, X0, X1); b.z = clamp(b.z + Math.cos(b.dir) * sp * dt, Z0, Z1); }
    if (b.tideCd <= 0) { b.state = 'tide'; b.sub = 0; b.t = 0.6; b.tideCd = phase2 ? 5.2 : 6.8; sfx.roar(); }
    else if (b.t <= 0 && d < 3.4) { b.state = 'snap'; b.sub = 0; b.t = 0.45; sfx.windup(); }
  } else if (b.state === 'snap') {
    if (b.sub === 0) {
      poseArg = { on: false, t: 0 };
      if (b.t <= 0) {
        b.sub = 1; b.t = 0.4; sfx.slam(); S.shake = 0.3;
        const sx = b.x + Math.sin(b.dir) * 1.6, sz = b.z + Math.cos(b.dir) * 1.6;
        ringFx(sx, sz, 1.4, 0xff8f6e);
        if (hyp(p.x - sx, p.z - sz) < 1.4) hurtPlayer(2, b.x, b.z, false);
      }
    } else {
      if (b.t <= 0) { b.state = 'chase'; b.t = 1.4; }
    }
  } else if (b.state === 'tide') {
    if (b.sub === 0) {
      b.tideMesh.visible = true; b.tideMesh.material.opacity = lerp(0, 0.42, clamp(1 - b.t / 0.6, 0, 1));
      b.y = lerp(0, -1.4, clamp(1 - b.t / 0.6, 0, 1));
      if (b.t <= 0) { b.sub = 1; b.t = 2.4; b.volleys = 0; b.root.visible = false; }
    } else if (b.sub === 1) {
      if (b.volleys < Math.floor((2.4 - b.t) / 0.9) + 1) {
        b.volleys++;
        for (let k = 0; k < 8; k++) { const a = b.volleys * 0.4 + k / 8 * TAU; shoot(b.x + Math.sin(a) * 1.0, b.z + Math.cos(a) * 1.0, a, 3.8, 0.2, 1, 0x5cc8ff); }
        sfx.shoot();
      }
      if (b.t <= 0) { b.sub = 2; b.t = 0.6; b.root.visible = true; }
    } else {
      b.tideMesh.material.opacity = lerp(0.42, 0, clamp(1 - b.t / 0.6, 0, 1));
      b.y = lerp(-1.4, 0, clamp(1 - b.t / 0.6, 0, 1));
      if (b.t <= 0) { b.tideMesh.visible = false; b.y = 0; b.state = 'chase'; b.t = 1.6; }
    }
  }
  const frontDot = (dx * Math.sin(b.dir) + dz * Math.cos(b.dir)) / d;
  if (b.root.visible && b.y > -0.4) {
    b.vuln = frontDot < 0.25;   // solo se le pega por la espalda o costado trasero, rodeándolo con el dash
    if (d < b.r + p.r + 0.01) {
      const R = b.r + p.r + 0.01, ux = dx / d, uz = dz / d;
      for (const a of [0, 0.5, -0.5, 1.05, -1.05, 1.57, -1.57]) {
        const c = Math.cos(a), s = Math.sin(a), tx = b.x + (ux * c - uz * s) * R, tz = b.z + (ux * s + uz * c) * R;
        if (freeAt(tx, tz, p.r)) { const k = Math.min(1, 0.12 / Math.max(1e-4, hyp(tx - p.x, tz - p.z))); moveEnt(p, (tx - p.x) * k, (tz - p.z) * k); break; }
      }
      hurtPlayer(1, b.x, b.z);
    }
  }
  b.pose(t, poseArg);
  b.eyes.scale.y = lerp(b.eyes.scale.y, t % 3.1 < 0.12 ? 0.15 : 1, 0.5);
  b.root.position.set(b.x - scr.ox, b.y, b.z - scr.oz); b.root.rotation.y = turn(b.root.rotation.y, b.dir, dt * 8);
  glow(b.mats, b.flash > 0 ? 0xffffff : 0x000000, b.flash > 0 ? 0.9 : 0);
  if (b.flash <= 0) { b.mats[0].emissive.setHex(0xffd23c); b.mats[0].emissiveIntensity = b.vuln ? 0.18 + 0.12 * Math.sin(t * 8) : 0; }
  $('bossfill').style.width = Math.max(0, b.hp / b.maxHp * 100) + '%';
}
function hitCangrejo(b, dmg) {
  damageEnemy(b, dmg, 0, 0, true);
  $('bossfill').style.width = Math.max(0, b.hp / b.maxHp * 100) + '%';
  if (b.dead) {
    b.tideMesh.visible = false;
    b.state = 'dying'; b.t = 2.2; b.mark.visible = false; b.root.visible = true; b.y = 0; sfx.roar(); S.shake = 0.7;
    S.flags.cangrejoDead = true;
    if (b.duel) grantPacifico('sur');
    $('bossbar').classList.add('hidden');
    setLook(b.scr); Sound.play(THEMES[b.scr.kind].song);
    for (const e of S.screen.enemies) if (!e.dead) damageEnemy(e, 99, 0, 0, false);
    for (const q of S.proj) q.life = 0;
    saveGame();
  }
}

// One entry per boss: the name on the bar, the flag that keeps him from coming back, and how to build him.
const BOSSES = {
  rey: { name: 'REY GLOOMCROWN', flag: 'bossDead', make: makeBoss },
  baron: { name: 'BARÓN CORNAMUSGO', flag: 'ramDead', make: makeBaron },
  escorpion: { name: 'ESCORPIÓN DE LAS DUNAS', flag: 'escorpionDead', make: makeEscorpion },
  oso: { name: 'OSO DE LA MONTAÑA', flag: 'osoDead', make: makeOso },
  cangrejo: { name: 'CANGREJO DE LA FORTALEZA', flag: 'cangrejoDead', make: makeCangrejo },
};
const bossAlive = (s) => !!s.bossKind && !S.flags[BOSSES[s.bossKind].flag];   // a beaten boss leaves his room an ordinary dungeon
function idleBoss(b) {   // waiting in a neighbouring screen: blinks and sways his crown, nothing else
  b.crown.rotation.z = Math.sin(timeU.value * 5) * 0.06;
  b.eyes.scale.y = timeU.value % 3.1 < 0.12 ? 0.15 : 1;
}
function updateBoss(b, dt) {
  const p = S.p, scr = S.screen, t = timeU.value;
  b.flash = Math.max(0, b.flash - dt); b.vuln = false;
  const dx = p.x - b.x, dz = p.z - b.z, d = hyp(dx, dz) || 1;
  const X0 = scr.ox + 2.2, X1 = scr.ox + SW - 2.2, Z0 = scr.oz + 2.2, Z1 = scr.oz + SH - 2.2;
  if (b.state === 'dying') {
    b.t -= dt; b.g.rotation.y += dt * 12; b.g.scale.setScalar(Math.max(0.01, b.t / 2.4));
    if (Math.random() < 0.6) burst(b.x + (Math.random() - 0.5) * 1.6, 0.4 + Math.random() * 1.2, b.z + (Math.random() - 0.5) * 1.6, Math.random() < 0.5 ? 0xff5fa2 : 0xffc93c, 2, 3);
    if (b.t <= 0) { scr.group.remove(b.root); world.remove(b.mark); b.mark.material.dispose(); scr.boss = null; kingReward(!!b.duel, true); }
    return;
  }
  b.t -= dt;
  if (b.state === 'intro') { if (b.t <= 0) { b.state = 'idle'; b.t = 0.9; } }
  else if (b.state === 'idle') {
    b.vuln = true; b.dir = turn(b.dir, Math.atan2(dx, dz), dt * 4);
    if (b.t <= 0) {
      if (!b.summoned && b.hp <= b.maxHp / 2) { b.state = 'summon'; b.t = 1.2; sfx.roar(); }
      else { b.state = b.next; b.next = b.next === 'slam' ? 'volley' : 'slam'; b.sub = 0; b.t = b.state === 'slam' ? 0.8 : 0.65; if (b.state === 'volley') sfx.windup(); }
    }
  } else if (b.state === 'slam') {
    if (b.sub === 0) {   // crouch; the red ring tracks you until just before the leap
      if (b.t > 0.3) { b.tx = clamp(p.x, X0, X1); b.tz = clamp(p.z, Z0, Z1); }
      b.dir = turn(b.dir, Math.atan2(b.tx - b.x, b.tz - b.z), dt * 8);
      if (b.t <= 0) { b.sub = 1; b.t = 0.5; b.sx = b.x; b.sz = b.z; sfx.jump(); }
    } else if (b.sub === 1) {   // airborne
      const k = clamp(1 - b.t / 0.5, 0, 1);
      b.x = lerp(b.sx, b.tx, k); b.z = lerp(b.sz, b.tz, k); b.y = Math.sin(k * Math.PI) * 2.8;
      if (b.t <= 0) {
        b.y = 0; b.sub = 2; b.t = 2.2; S.shake = 0.6; sfx.slam(); ringFx(b.x, b.z, 2.6, 0xffffff); burst(b.x, 0.2, b.z, 0xffffff, 12, 4);
        if (d < 2.5) hurtPlayer(2, b.x, b.z, true);
      }
    } else { b.vuln = true; if (b.t <= 0) { b.state = 'idle'; b.t = 0.7; } }
  } else if (b.state === 'volley') {
    if (b.sub === 0) { if (b.t <= 0) { b.sub = 1; b.t = 0; b.volleys = 0; } }
    else if (b.sub === 1) {
      if (b.t <= 0) {
        for (let k = 0; k < 10; k++) { const a = b.volleys * Math.PI / 10 + k / 10 * TAU; shoot(b.x + Math.sin(a) * 1.1, b.z + Math.cos(a) * 1.1, a, 4, 0.2, 2, 0xff5fa2); }
        sfx.shoot(); b.volleys++; b.t = 0.8;
        if (b.volleys >= 3) { b.sub = 2; b.t = 1.9; }
      }
    } else { b.vuln = true; if (b.t <= 0) { b.state = 'idle'; b.t = 0.6; } }
  } else if (b.state === 'summon') {
    if (b.t <= 0) {
      b.summoned = true;
      for (const [ax, az] of [[4.5, 3.5], [15.5, 11.5]]) scr.enemies.push(makeEnemy(scr, 1, scr.ox + ax, scr.oz + az));
      toast('¡El Rey Gloomcrown pide ayuda!'); b.state = 'idle'; b.t = 1.0;
    }
  }
  if (b.y < 0.5 && d < b.r + p.r + 0.01) {   // his body is solid: slide the player around it so they are never pinned in a corner
    const R = b.r + p.r + 0.01, ux = dx / d, uz = dz / d;
    for (const a of [0, 0.5, -0.5, 1.05, -1.05, 1.57, -1.57]) {
      const c = Math.cos(a), s = Math.sin(a), tx = b.x + (ux * c - uz * s) * R, tz = b.z + (ux * s + uz * c) * R;
      if (freeAt(tx, tz, p.r)) { const k = Math.min(1, 0.12 / Math.max(1e-4, hyp(tx - p.x, tz - p.z))); moveEnt(p, (tx - p.x) * k, (tz - p.z) * k); break; }
    }
  }
  // squash & stretch per phase
  let sy = 1;
  if (b.state === 'slam') sy = b.sub === 0 ? 0.72 + 0.05 * Math.sin(t * 40) : b.sub === 1 ? 1.15 : 0.88 + 0.04 * Math.sin(t * 6);
  else if (b.state === 'volley') sy = b.sub === 0 ? 1.08 + 0.05 * Math.sin(t * 30) : b.sub === 2 ? 0.88 + 0.04 * Math.sin(t * 6) : 1;
  else if (b.state === 'summon') sy = 1.1 + 0.06 * Math.sin(t * 25);
  const sxz = 1 / Math.sqrt(sy);
  b.g.scale.set(sxz, sy, sxz);
  const up = b.state === 'slam' ? (b.sub === 0 ? 1 : b.sub === 1 ? 2.5 : 0) : b.state === 'volley' && b.sub < 2 ? 1.7 : b.state === 'summon' ? 2.3 : 0;   // arms: crouch, leap, cast, call for help
  const roar = b.state === 'summon' || b.state === 'intro' || (b.state === 'slam' && b.sub === 0) || (b.state === 'volley' && b.sub === 0);
  b.armL.rotation.x = b.armR.rotation.x = lerp(b.armL.rotation.x, -up, 1 - Math.exp(-10 * dt));
  b.armL.rotation.z = -0.4 - up * 0.15; b.armR.rotation.z = 0.4 + up * 0.15;
  b.crown.rotation.z = Math.sin(t * 5) * 0.06 + (b.y > 0.2 ? Math.sin(t * 20) * 0.15 : 0);
  b.mouth.scale.y = roar ? 1.6 + Math.sin(t * 22) * 0.6 : 1;
  b.eyes.scale.y = lerp(b.eyes.scale.y, t % 3.1 < 0.12 ? 0.15 : 1, 0.5);
  if (b.state === 'volley' && b.sub < 2) b.g.rotation.y += dt * (b.sub === 0 ? 16 : 5); else b.g.rotation.y = 0;
  b.root.position.set(b.x - scr.ox, b.y, b.z - scr.oz); b.root.rotation.y = turn(b.root.rotation.y, b.dir, dt * 6);
  glow(b.mats, b.flash > 0 ? 0xffffff : 0x000000, b.flash > 0 ? 0.9 : 0);
  if (b.flash <= 0) { b.capM.material.emissive.setHex(0xffd23c); b.capM.material.emissiveIntensity = b.vuln ? 0.22 + 0.18 * Math.sin(t * 9) : 0; }
  b.mark.visible = b.state === 'slam' && b.sub < 2;
  if (b.mark.visible) { b.mark.position.set(b.tx, 0.1, b.tz); b.mark.scale.setScalar(2.5 + 0.12 * Math.sin(t * 18)); }
  $('bossfill').style.width = Math.max(0, b.hp / b.maxHp * 100) + '%';
}
function hitBoss(b, dmg) {
  damageEnemy(b, dmg, 0, 0, true);
  $('bossfill').style.width = Math.max(0, b.hp / b.maxHp * 100) + '%';
  if (b.dead) {   // el premio se asegura en el golpe final, igual que con el Barón: salir o recargar a mitad de la animación no lo pierde
    b.state = 'dying'; b.t = 2.4; b.mark.visible = false; sfx.roar(); S.shake = 0.7;
    S.flags.bossDead = true; if (b.duel) grantPacifico('norte'); $('bossbar').classList.add('hidden');
    setLook(b.scr); Sound.play(THEMES[b.scr.kind].song);
    for (const e of S.screen.enemies) if (!e.dead) damageEnemy(e, 99, 0, 0, false);
    for (const q of S.proj) q.life = 0;
    saveGame();
  }
}
function returnToVillage(gemKey = 'selva') {   // al vencer o calmar a un Guardián, Pip vuelve a la plaza frente a la fuente con la gema encendida
  S.fade = { t: 0, to: SCREENS.find(d => d.id === 'V'), done: false, at: [10, 9], dir: Math.PI, after() {
    const f = S.screen.fountains[0], col = REGION_COLORS[gemKey] || REGION_COLORS.selva;
    if (f) { burst(f.x, 1.0, f.z, col, 16, 3.5); ringFx(f.x, f.z, 2.2, col); }
    sfx.seal();
    const msg = gemasEncendidas().length >= REGION_ORDER.length
      ? '¡La fuente está entera! Un portal se abre en el medio del pueblo.'
      : gemKey === 'selva' ? '¡La gema verde brilla en la fuente! Se abrieron los otros portales.'
      : gemKey === 'desierto' ? '¡La gema amarilla brilla en la fuente!'
      : gemKey === 'nieve' ? '¡La gema celeste brilla en la fuente!'
      : '¡La gema azul brilla en la fuente!';
    toast(msg, 3.4);
  } };
}
function guardianReward(rid, pacifico, fought = !pacifico) {
  const s = S.screen, b = s.boss;
  const g = GUARDIAN_REGIONS[rid] || GUARDIAN_REGIONS.norte;
  S.flags[g.bossFlag] = true;
  if (rid === 'este') S.flags.ambar = true;
  if (pacifico) grantPacifico(rid);
  if (b) { if (b.icicles) clearOsoIcicles(b); if (b.tideMesh) { s.group.remove(b.tideMesh); b.tideMesh.material.dispose(); } s.group.remove(b.root); world.remove(b.mark); b.mark.material.dispose(); s.boss = null; }
  $('bossbar').classList.add('hidden');
  for (const e of s.enemies) { burst(e.x, 0.5, e.z, e.color, 10, 3.5); freeEnemy(e); }
  s.enemies.length = 0;
  setLook(s); Sound.play(THEMES[s.kind].song);
  sfx.win(); updateHUD(); setObjective(); saveGame();
  if (rid === 'este') {
    const lines = ['¡Ganaste la gema amarilla! ¡Y encontraste ámbar!'];
    if (pacifico) lines.push('¡Hay ropa nueva en la tienda de Mila!');
    const premio = () => say('¡Premio!', lines, () => returnToVillage('desierto'));
    if (fought) say('Escorpión', ['Ssss… ganaste. La gema es tuya.'], premio); else premio();
    return;
  }
  const lines = ['¡Ganaste la gema verde!', '¡Aprendiste el Súper Salto Rápido! Apretá el botón nuevo.'];
  if (pacifico) lines.push('¡Hay ropa nueva en la tienda de Mila!');
  const premio = () => say('¡Premio!', lines, () => returnToVillage('selva'));
  if (fought) say('Rey Gloomcrown', ['Está bien, me ganaste. Tomá la gema.'], premio); else premio();
}
const kingReward = (pacifico, fought = !pacifico) => guardianReward('norte', pacifico, fought);

