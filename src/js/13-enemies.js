// ---- enemies ----
function makeEnemy(scr, type, x, z) {
  const m = type === 1 ? buildBlob() : type === 2 ? buildBeetle() : buildSpore();
  const e = { ...m, type, scr, x, z, r: type === 2 ? 0.38 : 0.34, hp: 2, dir: Math.random() * TAU, kx: 0, kz: 0, flash: 0, dead: false, dieT: 0, state: 'idle', t: Math.random() * 2, cd: 1 + Math.random(), ph: Math.random() * 6, wander: false, cx: 0, cz: 0 };
  m.root.position.set(x - scr.ox, 0, z - scr.oz); m.root.rotation.y = e.dir; scr.group.add(m.root);
  return e;
}
function damageEnemy(e, dmg, nx, nz, boss) {
  if (e.flash > 0 || e.dead) return;
  const d = hyp(nx, nz) || 1;
  e.hp -= dmg; e.flash = 0.14; sfx.hit(); burst(e.x, 0.5, e.z, 0xffffff, 4, 2.5);
  if (!boss) { e.kx = nx / d * 7; e.kz = nz / d * 7; }
  if (e.hp <= 0) {
    e.dead = true; e.dieT = 0.3; sfx.kill(); burst(e.x, 0.5, e.z, e.color, 10, 3.5);
    if (!boss) { const r = Math.random(); if (r < 0.4) addItem(e.scr, 'coin', e.x, e.z); else if (r < 0.65 && S.p.hp < S.p.maxHp) addItem(e.scr, 'heart', e.x, e.z); }
  }
}
function updateEnemies(dt) {
  const scr = S.screen, p = S.p;
  for (let i = scr.enemies.length - 1; i >= 0; i--) {
    const e = scr.enemies[i];
    if (e.dead) {
      e.dieT -= dt; const k = Math.max(0.01, e.dieT / 0.3);
      e.g.scale.setScalar(k); e.g.rotation.y += dt * 14;
      if (e.dieT <= 0) { scr.group.remove(e.root); scr.enemies.splice(i, 1); }
      continue;
    }
    e.flash = Math.max(0, e.flash - dt);
    const k = Math.exp(-9 * dt); e.kx *= k; e.kz *= k;
    e.g.position.x = 0;
    if (e.type === 1) updBlob(e, dt); else if (e.type === 2) updBeetle(e, dt); else updSpore(e, dt);
    e.root.position.set(e.x - scr.ox, 0, e.z - scr.oz); e.root.rotation.y = turn(e.root.rotation.y, e.dir, dt * 12);
    glow(e.mats, e.flash > 0 ? 0xffffff : 0x000000, e.flash > 0 ? 0.9 : 0);
  }
  if (scr.boss) updateBoss(scr.boss, dt);
}
// Gloop: hops straight at you
function updBlob(e, dt) {
  const p = S.p, dx = p.x - e.x, dz = p.z - e.z, d = hyp(dx, dz) || 1;
  let k = 0;
  if (d < 7.5 && !p.dead) { k = 1.75; e.dir = Math.atan2(dx, dz); e.t = 1; }
  else { e.t -= dt; if (e.t <= 0) { e.t = 1 + Math.random() * 2; e.dir = Math.random() * TAU; e.wander = Math.random() < 0.6; } k = e.wander ? 0.7 : 0; }
  moveEnt(e, (Math.sin(e.dir) * k + e.kx) * dt, (Math.cos(e.dir) * k + e.kz) * dt);
  if (d < e.r + p.r + 0.06) hurtPlayer(1, e.x, e.z);
  e.ph += dt * (k ? 9 : 3);
  const h = Math.abs(Math.sin(e.ph)), q = 0.5 - h;
  e.g.position.y = h * (k ? 0.22 : 0.06); e.g.scale.set(1 + q * 0.12, 1 - q * 0.2 + h * 0.08, 1 + q * 0.12);
  e.eyes.scale.y = lerp(e.eyes.scale.y, (timeU.value + e.ph) % 2.9 < 0.12 ? 0.15 : 1, 0.5);
  e.sprout.rotation.z = Math.sin(e.ph * 0.6) * 0.25;
  e.mouth.scale.y = k ? 0.03 + Math.abs(Math.sin(e.ph * 0.5)) * 0.05 : 0.03;   // mouth opens while it chases
}
// Thornback: patrols, winds up (shaking), then charges in a straight line; stunned if it hits a wall or your shield
function updBeetle(e, dt) {
  const p = S.p, dx = p.x - e.x, dz = p.z - e.z, d = hyp(dx, dz) || 1;
  e.cd -= dt;
  if (e.state === 'patrol') {
    const ox = e.x, oz = e.z;
    moveEnt(e, (Math.sin(e.dir) * 1.1 + e.kx) * dt, (Math.cos(e.dir) * 1.1 + e.kz) * dt);
    if (hyp(e.x - ox, e.z - oz) < 0.4 * dt) e.dir += Math.PI * (0.5 + Math.random());
    if (d < 8 && e.cd <= 0 && !p.dead) { e.state = 'wind'; e.t = 0.65; e.dir = Math.atan2(dx, dz); sfx.windup(); }
  } else if (e.state === 'wind') {
    e.t -= dt; moveEnt(e, e.kx * dt, e.kz * dt);
    e.g.position.x = Math.sin(timeU.value * 70) * 0.045;
    if (e.t <= 0) { e.state = 'charge'; e.t = 1.0; e.cx = Math.sin(e.dir); e.cz = Math.cos(e.dir); }
  } else if (e.state === 'charge') {
    const ox = e.x, oz = e.z;
    moveEnt(e, e.cx * 9.5 * dt, e.cz * 9.5 * dt);
    e.t -= dt;
    if (hyp(e.x - ox, e.z - oz) < 9.5 * dt * 0.5 || e.t <= 0) { e.state = 'stun'; e.t = 1.3; S.shake = Math.max(S.shake, 0.12); burst(e.x + e.cx * 0.4, 0.3, e.z + e.cz * 0.4, 0xffffff, 4, 2); }
  } else {
    e.t -= dt; moveEnt(e, e.kx * dt, e.kz * dt);
    e.g.rotation.z = Math.sin(timeU.value * 12) * 0.14;
    if (e.t <= 0) { e.state = 'patrol'; e.cd = 1.2; e.dir = Math.random() * TAU; e.g.rotation.z = 0; }
  }
  if (d < e.r + p.r + 0.05) {
    if (e.state === 'charge' && hurtPlayer(2, e.x, e.z) === 'blocked') { e.state = 'stun'; e.t = 1.7; e.kx = -e.cx * 7; e.kz = -e.cz * 7; }
    else hurtPlayer(1, e.x, e.z);
  }
  const moving = e.state === 'patrol' || e.state === 'charge';
  e.ph += dt * (moving ? 20 : 0);
  const sc = moving ? Math.sin(e.ph) : 0, snap = e.state === 'wind' || e.state === 'charge' ? 0.5 + Math.sin(timeU.value * 30) * 0.3 : 0.1;
  e.legs.forEach((l, i) => { l.rotation.x = (i & 1 ? -sc : sc) * 0.5; });
  for (const q of e.mand) q.m.rotation.z = -q.s * (0.3 + snap);
  e.eyes.scale.y = lerp(e.eyes.scale.y, (timeU.value + e.ph) % 3.3 < 0.12 ? 0.15 : 1, 0.5);
}
// Puffcap: keeps its distance and lobs spores after a short squash
function updSpore(e, dt) {
  const p = S.p, dx = p.x - e.x, dz = p.z - e.z, d = hyp(dx, dz) || 1;
  e.cd -= dt; let k = 0;
  if (e.state === 'aim') {
    e.t -= dt; e.dir = Math.atan2(dx, dz);
    const q = 1 - e.t / 0.5; e.capM.scale.y = 0.36 * (1 - 0.45 * q); e.capM.position.y = 0.34 - 0.07 * q;
    if (e.t <= 0) {
      shoot(e.x + Math.sin(e.dir) * 0.4, e.z + Math.cos(e.dir) * 0.4, e.dir, 4.2, 0.17, 1, 0xff7ab8); sfx.shoot();
      e.state = 'idle'; e.cd = 2.3; e.capM.scale.y = 0.36; e.capM.position.y = 0.34;
    }
  } else {
    if (d < 8.5 && e.cd <= 0 && !p.dead) { e.state = 'aim'; e.t = 0.5; }
    else if (d < 2.6) { k = -1.2; e.dir = Math.atan2(dx, dz); }
    else if (d > 6) { k = 0.6; e.dir = Math.atan2(dx, dz); }
    else { e.t -= dt; if (e.t <= 0) { e.t = 1.5 + Math.random() * 2; e.dir = Math.random() * TAU; e.wander = Math.random() < 0.5; } k = e.wander ? 0.5 : 0; }
  }
  moveEnt(e, (Math.sin(e.dir) * k + e.kx) * dt, (Math.cos(e.dir) * k + e.kz) * dt);
  if (d < e.r + p.r + 0.05) hurtPlayer(1, e.x, e.z);
  e.capM.rotation.z = Math.sin(timeU.value * 2.2 + e.ph) * 0.07;
  e.eyes.scale.y = lerp(e.eyes.scale.y, (timeU.value + e.ph) % 3.1 < 0.12 ? 0.15 : 1, 0.5);
}
function shoot(x, z, a, speed, r, dmg, color) {
  const m = new THREE.Mesh(GEO.sph, pmat(color)); m.scale.setScalar(r); m.position.set(x, 0.45, z); world.add(m);
  S.proj.push({ x, z, r, vx: Math.sin(a) * speed, vz: Math.cos(a) * speed, life: 3.2, dmg, mesh: m });
}
function updateProjectiles(dt) {
  const p = S.p;
  for (let i = S.proj.length - 1; i >= 0; i--) {
    const q = S.proj[i]; q.life -= dt; q.x += q.vx * dt; q.z += q.vz * dt; q.mesh.position.set(q.x, 0.45, q.z);
    let gone = q.life <= 0 || solidTile(Math.floor(q.x), Math.floor(q.z));
    if (!gone && hyp(p.x - q.x, p.z - q.z) < q.r + p.r && hurtPlayer(q.dmg, q.x - q.vx, q.z - q.vz) !== 'none') gone = true;
    if (gone) { burst(q.x, 0.45, q.z, q.mesh.material.color.getHex(), 4, 2); world.remove(q.mesh); S.proj.splice(i, 1); }
  }
}

