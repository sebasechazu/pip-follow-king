// ---- enemies ----
// One entry per enemy type: build, update, radius, hit points and the odd rule of that type.
// `spin` is how fast the model turns to face `dir` (0 = it snaps, so `dir` is what the player sees);
// `guard` returns true when a hit coming from that direction bounces; `split` makes it divide when it dies.
const ENEMY_TYPES = {
  1: { build: buildToad, update: updToad, r: 0.34, hp: 2 },
  2: { build: buildRam, update: updRam, r: 0.4, hp: 3 },
  3: { build: buildArcher, update: updArcher, r: 0.36, hp: 2 },
  4: { build: buildBat, update: updBat, r: 0.3, hp: 1 },
  5: { build: buildShielder, update: updShielder, r: 0.38, hp: 3, spin: 0, guard: (e, nx, nz) => -(Math.sin(e.dir) * nx + Math.cos(e.dir) * nz) / (hyp(nx, nz) || 1) > 0.25 },
  6: { build: buildSpider, update: updSpider, r: 0.46, hp: 2, miniR: 0.24, split: true },
};
const ENEMY_CH = new Set(Object.keys(ENEMY_TYPES));   // map characters that spawn an enemy
const GUARDIAN_REGIONS = {
  norte: { name: 'la selva', bossFlag: 'bossDead', pacFlag: 'pacificoSelva', pacItems: ['corona-hojas', 'capa-hojas'] },
  este:  { name: 'el desierto', bossFlag: 'escorpionDead', pacFlag: 'pacificoDesierto', pacItems: ['tocado-plumas', 'capa-bordada'] },
  oeste: { name: 'la nieve', bossFlag: 'osoDead', pacFlag: 'pacificoNieve', pacItems: ['capucha-astas', 'capa-celeste'] },
  sur:   { name: 'la costa', bossFlag: 'cangrejoDead', pacFlag: 'pacificoCosta', pacItems: ['diadema-coral', 'capa-agua'] },
};
function regionEnemyTotal(rid) {   // total de spawns de enemigos en los mapas de la región (jefes e invocados no cuentan)
  const r = REGIONS[rid]; if (!r) return 0;
  let n = 0;
  for (const d of r.screens) for (const row of d.map) for (let i = 0; i < row.length; i++) if (ENEMY_CH.has(row[i])) n++;
  return n;
}
function regionDeadIds(rid) { return S.dead.filter(id => regionOf(id.split(':')[0]) === rid); }
function regionPacifiedIds(rid) { return S.pacified.filter(id => regionOf(id.split(':')[0]) === rid); }
function regionPeaceReady(rid) {   // 0 enemigos vencidos en la región y al menos la mitad pacificados
  const total = regionEnemyTotal(rid);
  return total > 0 && regionDeadIds(rid).length === 0 && regionPacifiedIds(rid).length >= Math.ceil(total / 2);
}
function grantPacifico(rid) {   // marca la región como cerrada por la vía pacífica y entrega su prenda exclusiva
  const g = GUARDIAN_REGIONS[rid]; if (!g) return;
  S.flags[g.pacFlag] = true; S.flags.pacifico = true;
  for (const id of g.pacItems) if (!S.p.owned.includes(id)) S.p.owned.push(id);
}
function makeEnemy(scr, type, x, z, mini, sp) {   // sp = the map spawn it came from (null for the king's summons): a killed spawn stays dead
  const t = ENEMY_TYPES[type], m = t.build(mini), hp = mini ? 1 : t.hp;
  const e = { ...m, type, mini: !!mini, sp: sp || null, scr, x, z, r: mini ? t.miniR : t.r, hp, maxHp: hp, sleepHp: hp, dir: Math.random() * TAU, kx: 0, kz: 0, flash: 0, dead: false, dieT: 0, state: 'idle', peace: 'hostile', sleepT: 0, eatT: 0, zSprite: null, cuenco: null, aura: null, t: Math.random() * 2, cd: 1 + Math.random(), ph: Math.random() * 6, wander: false, cx: 0, cz: 0, rest: mini ? 0.7 : 0 };
  m.root.position.set(x - scr.ox, 0, z - scr.oz); m.root.rotation.y = e.dir; scr.group.add(m.root);
  return e;
}
function clearPeaceExtras(e) {
  for (const k of ['zSprite', 'cuenco', 'aura']) {
    const o = e[k]; if (!o) continue;
    e.root.remove(o);
    o.traverse(n => {
      if (n.geometry && !sharedRes(n.geometry)) n.geometry.dispose();
      for (const m of n.material ? (Array.isArray(n.material) ? n.material : [n.material]) : []) if (!sharedRes(m)) { if (m.map && !sharedRes(m.map)) m.map.dispose(); m.dispose(); }
    });
    e[k] = null;
  }
}
function freeEnemy(e) {
  clearPeaceExtras(e);
  e.scr.group.remove(e.root);
  for (const m of e.mats) m.dispose();
}
function sleepHitEnemy(e, nx, nz) {
  if (e.flash > 0 || e.dead || e.peace !== 'hostile') return;
  const d = hyp(nx, nz) || 1, t = ENEMY_TYPES[e.type];
  if (t.guard && t.guard(e, nx, nz)) { sfx.tink(); burst(e.x - nx / d * 0.4, 0.6, e.z - nz / d * 0.4, 0xffffff, 4, 2); return; }
  e.sleepHp -= 1; e.flash = 0.14; sfx.bonk(); burst(e.x, 0.5, e.z, 0xdff6ff, 4, 2);
  e.kx = nx / d * 5; e.kz = nz / d * 5;
  if (e.sleepHp <= 0) putToSleep(e);
}
function putToSleep(e) {
  clearPeaceExtras(e);
  e.peace = 'sleep'; e.sleepT = SLEEP_DUR; e.kx = e.kz = 0; e.state = 'idle';
  e.g.scale.setScalar(1); e.g.rotation.set(0, 0, -1.35); e.g.position.set(0, e.type === 4 ? 0.28 : 0.35, 0);
  if (e.eyes) e.eyes.visible = false;
  if (e.arrow) e.arrow.visible = false;
  e.zSprite = spriteZ(); e.zSprite.position.set(0, 1.0, 0); e.root.add(e.zSprite);
  sfx.sleep(); toast('¡Se durmió! Dale pienso antes de que despierte.');
}
function wakeEnemy(e, angry) {
  clearPeaceExtras(e);
  e.peace = 'hostile'; e.sleepHp = e.maxHp; e.sleepT = 0;
  e.g.scale.setScalar(1); e.g.rotation.set(0, 0, 0); e.g.position.set(0, e.type === 4 ? 0.85 : 0, 0);
  if (e.eyes) e.eyes.visible = true;
  if (angry) { e.flash = 0.25; sfx.windup(); burst(e.x, 0.65, e.z, 0xff5c5c, 6, 2.5); }
}
function feedEnemy(e) {
  if (!e || e.dead || e.peace !== 'sleep' || S.p.pienso <= 0) return;
  S.p.pienso -= 1; updateHUD();
  clearPeaceExtras(e);
  e.peace = 'eat'; e.eatT = EAT_DUR; e.sleepT = 0;
  e.g.scale.setScalar(1); e.g.rotation.set(0.35, 0, 0); e.g.position.set(0, 0, 0);
  if (e.eyes) e.eyes.visible = true;
  e.cuenco = buildCuencoPienso(); e.cuenco.scale.setScalar(0.75); e.cuenco.position.set(0, 0, e.r + 0.35);
  e.root.add(e.cuenco);
  sfx.acorn(); burst(e.x, 0.35, e.z, 0xd9a441, 5, 2);
}
function pacifyEnemy(e, fromSave) {
  clearPeaceExtras(e);
  e.peace = 'pacified'; e.eatT = 0; e.sleepT = 0; e.kx = e.kz = 0;
  e.g.scale.setScalar(1); e.g.rotation.set(0, 0, 0); e.g.position.set(0, e.type === 4 ? 0.85 : 0, 0);
  if (e.eyes) e.eyes.visible = true;
  if (e.arrow) e.arrow.visible = false;
  e.aura = aureolaVerde(); e.aura.position.set(0, e.type === 4 ? 1.45 : 1.15, 0); e.root.add(e.aura);
  if (!fromSave) {
    sfx.heart(); burst(e.x, 0.7, e.z, 0x7dffb0, 10, 3);
    let msg = '¡Ahora es tu amigo!';
    if (freeAt(e.x, e.z, 0.1) && Math.random() < 0.4) addItem(e.scr, 'coin', e.x, e.z);
    if (e.sp) {
      const rid = e.scr.region, wasReady = regionPeaceReady(rid);
      e.sp.left = e.mini ? e.sp.left - 1 : 0;
      if (e.sp.left <= 0) {
        if (!e.sp.killed) { if (!S.pacified.includes(e.sp.id)) S.pacified.push(e.sp.id); }
        else if (!S.dead.includes(e.sp.id)) S.dead.push(e.sp.id);
      }
      const g = GUARDIAN_REGIONS[rid];
      if (g && !wasReady && !S.flags[g.bossFlag] && regionPeaceReady(rid)) msg = '¡Hiciste amigos en toda la región! El Guardián quiere charlar.';
      saveGame();
    }
    toast(msg, msg.length > 30 ? 3.4 : 2.6);
    if (e.scr.clear) checkSwitches(e.scr);
  }
}
function damageEnemy(e, dmg, nx, nz, boss) {
  if (e.flash > 0 || e.dead) return;
  if (!boss && (e.peace === 'pacified' || e.peace === 'eat')) return;
  if (!boss && e.peace === 'sleep') wakeEnemy(e, false);
  const d = hyp(nx, nz) || 1, t = ENEMY_TYPES[e.type];
  if (!boss && dmg < 99 && t.guard && t.guard(e, nx, nz)) { sfx.tink(); burst(e.x - nx / d * 0.4, 0.6, e.z - nz / d * 0.4, 0xffffff, 4, 2); return; }   // bounces off the shield
  e.hp -= dmg; e.flash = 0.14; sfx.hit(); burst(e.x, 0.5, e.z, 0xffffff, 4, 2.5);
  if (!boss) { e.kx = nx / d * 7; e.kz = nz / d * 7; }
  if (e.hp <= 0) {
    e.dead = true; e.dieT = 0.3; clearPeaceExtras(e); sfx.kill(); burst(e.x, 0.5, e.z, e.color, 10, 3.5);
    if (!boss && freeAt(e.x, e.z, 0.1)) { const r = Math.random(); if (r < 0.4) addItem(e.scr, 'coin', e.x, e.z); else if (r < 0.65 && S.p.hp < S.p.maxHp) addItem(e.scr, 'heart', e.x, e.z); }
    if (!boss && t.split && !e.mini) splitSpider(e);
    if (e.sp) {   // the spawn counts as dead when the big spider and both spiderlings are gone; leaving with one alive brings it back whole
      e.sp.killed = true;
      e.sp.left = e.mini ? e.sp.left - 1 : (t.split ? 2 : 0);
      if (e.sp.left <= 0 && !S.dead.includes(e.sp.id)) { S.dead.push(e.sp.id); saveGame(); }
    }
    if (e.scr.clear) checkSwitches(e.scr);   // the room may have just been cleared
  }
}
function idleEnemy(e, dt) {   // in a neighbouring screen: stays put, breathes and blinks; harmless until its screen is the current one
  e.ph += dt * 3;
  e.g.position.y = (e.type === 4 ? 0.85 : 0) + Math.abs(Math.sin(e.ph)) * 0.03;
  e.eyes.scale.y = (timeU.value + e.ph) % 3 < 0.12 ? 0.15 : 1;
  if (e.wingL) { const f = Math.sin(e.ph * 2) * 0.4; e.wingL.rotation.z = 0.35 + f; e.wingR.rotation.z = -0.35 - f; }
  if (e.peace === 'pacified' && e.aura) { e.aura.rotation.y = timeU.value * 0.8; e.aura.userData.halo.scale.setScalar(1 + Math.sin(timeU.value * 2.4) * 0.08); }
}
function updateEnemies(dt) {
  const scr = S.screen, p = S.p, now = timeU.value;
  for (let i = scr.enemies.length - 1; i >= 0; i--) {
    const e = scr.enemies[i];
    if (e.dead) {
      e.dieT -= dt; const k = Math.max(0.01, e.dieT / 0.3);
      e.g.scale.setScalar(k); e.g.rotation.y += dt * 14;
      if (e.dieT <= 0) { freeEnemy(e); scr.enemies.splice(i, 1); }
      continue;
    }
    e.flash = Math.max(0, e.flash - dt);
    const k = Math.exp(-9 * dt); e.kx *= k; e.kz *= k;
    e.g.position.x = 0;
    const t = ENEMY_TYPES[e.type], spin = t.spin ?? 12;
    if (e.peace === 'sleep') {
      moveEnt(e, e.kx * dt, e.kz * dt);
      e.sleepT -= dt;
      if (e.zSprite) e.zSprite.position.y = 0.98 + Math.sin(now * 2.5) * 0.08;
      if (e.sleepT < 1.5) e.g.position.x = Math.sin(now * 40) * 0.03;
      if (e.sleepT <= 0) wakeEnemy(e, true);
    } else if (e.peace === 'eat') {
      e.eatT -= dt;
      e.g.rotation.x = 0.35 + Math.sin(now * 14) * 0.12;
      if (e.eatT <= 0) pacifyEnemy(e, false);
    } else if (e.peace === 'pacified') {
      moveEnt(e, e.kx * dt, e.kz * dt);
      if (hyp(p.x - e.x, p.z - e.z) < 4) e.dir = Math.atan2(p.x - e.x, p.z - e.z);
      e.ph += dt * 3;
      e.g.position.y = (e.type === 4 ? 0.85 : 0) + Math.abs(Math.sin(e.ph)) * 0.03;
      if (e.wingL) { const f = Math.sin(e.ph * 2) * 0.4; e.wingL.rotation.z = 0.35 + f; e.wingR.rotation.z = -0.35 - f; }
      if (e.aura) { e.aura.rotation.y = now * 0.8; e.aura.userData.halo.scale.setScalar(1 + Math.sin(now * 2.4) * 0.08); }
    } else {
      t.update(e, dt);
    }
    const o = e.scr;   // nobody leaves its own screen, so nothing walks into the village either
    e.x = clamp(e.x, o.ox + e.r + 0.02, o.ox + SW - e.r - 0.02); e.z = clamp(e.z, o.oz + e.r + 0.02, o.oz + SH - e.r - 0.02);
    e.root.position.set(e.x - scr.ox, 0, e.z - scr.oz); e.root.rotation.y = spin ? turn(e.root.rotation.y, e.dir, dt * spin) : e.dir;
    glow(e.mats, e.flash > 0 ? 0xffffff : 0x000000, e.flash > 0 ? 0.9 : 0);
  }
  if (scr.boss) scr.boss.update(dt);
  for (const o of S.screens) if (o !== scr && o.group.visible) {   // neighbours wait where they stand
    for (const e of o.enemies) if (!e.dead) idleEnemy(e, dt);
    if (o.boss) o.boss.idle(dt);
  }
}
// Toad: hops straight at you
function updToad(e, dt) {
  const p = S.p, dx = p.x - e.x, dz = p.z - e.z, d = hyp(dx, dz) || 1;
  let k = 0;
  if (d < 7.5 && !p.dead) { k = 1.75; e.dir = Math.atan2(dx, dz); e.t = 1; }
  else { e.t -= dt; if (e.t <= 0) { e.t = 1 + Math.random() * 2; e.dir = Math.random() * TAU; e.wander = Math.random() < 0.6; } k = e.wander ? 0.7 : 0; }
  moveEnt(e, (Math.sin(e.dir) * k + e.kx) * dt, (Math.cos(e.dir) * k + e.kz) * dt);
  if (d < e.r + p.r + 0.06) hurtPlayer(1, e.x, e.z);
  e.ph += dt * (k ? 9 : 3);
  const h = Math.abs(Math.sin(e.ph)), q = 0.5 - h;
  e.g.position.y = h * (k ? 0.22 : 0.06); e.g.scale.set(1 + q * 0.12, 1 - q * 0.2 + h * 0.08, 1 + q * 0.12);
  e.legs.rotation.x = h * 0.6;   // hind legs kick down and back on every hop
  e.eyes.scale.y = lerp(e.eyes.scale.y, (timeU.value + e.ph) % 2.9 < 0.12 ? 0.15 : 1, 0.5);
}
// Bat: weaves towards Pip above the ground; only walls, doors and the edge of its screen stop it
function batMove(e, dx, dz) {
  const scr = e.scr;
  const hit = (x, z) => { const tx = Math.floor(x - scr.ox), tz = Math.floor(z - scr.oz); return tx < 0 || tz < 0 || tx >= SW || tz >= SH || scr.map[tz][tx] === '#' || scr.map[tz][tx] === 'D'; };
  const blocked = (x, z) => hit(x - e.r, z) || hit(x + e.r, z) || hit(x, z - e.r) || hit(x, z + e.r) || hit(x, z);
  if (dx && !blocked(e.x + dx, e.z)) e.x += dx;
  if (dz && !blocked(e.x, e.z + dz)) e.z += dz;
}
function updBat(e, dt) {
  const p = S.p, dx = p.x - e.x, dz = p.z - e.z, d = hyp(dx, dz) || 1, near = d < 10 && !p.dead;
  if (near) e.dir = Math.atan2(dx, dz);
  e.ph += dt * 8;
  const k = near ? 2.3 : 1, zig = Math.sin(e.ph * 0.5) * 1.4;   // sideways weave across its heading
  batMove(e, (Math.sin(e.dir) * k + Math.cos(e.dir) * zig + e.kx) * dt, (Math.cos(e.dir) * k - Math.sin(e.dir) * zig + e.kz) * dt);
  if (d < e.r + p.r + 0.05 && hurtPlayer(1, e.x, e.z) === 'blocked') { e.kx = -dx / d * 7; e.kz = -dz / d * 7; }   // the shield throws it back
  e.g.position.y = 0.85 + Math.sin(e.ph * 0.7) * 0.12;
  const flap = Math.sin(e.ph * 2);
  e.wingL.rotation.z = 0.35 + flap * 0.75; e.wingR.rotation.z = -0.35 - flap * 0.75;
}
// Shielder: walks slowly at Pip and turns slowly, so he can be flanked; hits from the front bounce (see ENEMY_TYPES)
function updShielder(e, dt) {
  const p = S.p, dx = p.x - e.x, dz = p.z - e.z, d = hyp(dx, dz) || 1, near = d < 9 && !p.dead;
  if (near) e.dir = turn(e.dir, Math.atan2(dx, dz), dt * 1.5);
  const k = near ? 0.75 : 0;
  moveEnt(e, (Math.sin(e.dir) * k + e.kx) * dt, (Math.cos(e.dir) * k + e.kz) * dt);
  if (d < e.r + p.r + 0.05) hurtPlayer(1, e.x, e.z);
  e.ph += dt * (k ? 7 : 0);
  const sw = Math.sin(e.ph);
  e.footL.position.z = sw * 0.09; e.footR.position.z = -sw * 0.09;
  e.g.position.y = Math.abs(sw) * 0.03;
}
// Spider: scuttles straight at you on its eight legs; the big one splits in two small, fast spiderlings that never split again
function updSpider(e, dt) {
  const p = S.p, dx = p.x - e.x, dz = p.z - e.z, d = hyp(dx, dz) || 1;
  let k = 0;
  if (e.rest > 0) e.rest -= dt;   // just born: still and harmless
  else if (d < 7.5 && !p.dead) { k = e.mini ? 2.6 : 1.5; e.dir = Math.atan2(dx, dz); e.t = 1; }
  else { e.t -= dt; if (e.t <= 0) { e.t = 1 + Math.random() * 2; e.dir = Math.random() * TAU; e.wander = Math.random() < 0.6; } k = e.wander ? 0.7 : 0; }
  moveEnt(e, (Math.sin(e.dir) * k + e.kx) * dt, (Math.cos(e.dir) * k + e.kz) * dt);
  if (e.rest <= 0 && d < e.r + p.r + 0.06) hurtPlayer(1, e.x, e.z);
  e.ph += dt * (k ? 11 : 2.5);
  const sw = Math.sin(e.ph), y0 = 0.3 * e.s;
  e.g.position.y = Math.abs(sw) * 0.025;
  e.legs[0].rotation.y = e.legs[2].rotation.y = sw * 0.32; e.legs[1].rotation.y = e.legs[3].rotation.y = -sw * 0.32;   // two diagonal pairs swing together
  e.legs[0].position.y = e.legs[3].position.y = y0 + Math.max(0, sw) * 0.05; e.legs[1].position.y = e.legs[2].position.y = y0 + Math.max(0, -sw) * 0.05;   // and lift off the ground
  e.eyes.scale.y = lerp(e.eyes.scale.y, (timeU.value + e.ph) % 2.9 < 0.12 ? 0.15 : 1, 0.5);
}
// Archer: keeps his distance (backs off when Pip is close, closes in when far), stops, draws for half a second and looses one arrow
function updArcher(e, dt) {
  const p = S.p, dx = p.x - e.x, dz = p.z - e.z, d = hyp(dx, dz) || 1;
  e.cd -= dt; let k = 0, draw = 0;
  if (e.state === 'aim') {
    e.t -= dt; e.dir = Math.atan2(dx, dz); draw = clamp(1 - e.t / 0.5, 0, 1);
    if (e.t <= 0) {
      shootArrow(e.x + Math.sin(e.dir) * 0.4, e.z + Math.cos(e.dir) * 0.4, e.dir, 4.2, 0.17, 1); sfx.shoot();
      e.state = 'idle'; e.cd = 2.3;
    }
  } else {
    if (d < 8.5 && e.cd <= 0 && !p.dead) { e.state = 'aim'; e.t = 0.5; sfx.windup(); }
    else if (d < 2.6) { k = -1.2; e.dir = Math.atan2(dx, dz); }
    else if (d > 6) { k = 0.6; e.dir = Math.atan2(dx, dz); }
    else { e.t -= dt; if (e.t <= 0) { e.t = 1.5 + Math.random() * 2; e.dir = Math.random() * TAU; e.wander = Math.random() < 0.5; } k = e.wander ? 0.5 : 0; }
  }
  moveEnt(e, (Math.sin(e.dir) * k + e.kx) * dt, (Math.cos(e.dir) * k + e.kz) * dt);
  if (d < e.r + p.r + 0.05) hurtPlayer(1, e.x, e.z);
  const aiming = e.state === 'aim';
  e.ph += dt * (k ? 9 : 0);
  const sw = Math.sin(e.ph);
  e.legs[0].rotation.x = sw * 0.7; e.legs[1].rotation.x = -sw * 0.7;
  e.g.position.y = Math.abs(sw) * 0.03;
  e.armL.rotation.x = e.armR.rotation.x = aiming ? -1.35 : sw * 0.5;   // both arms come up to the bow while he draws
  e.bow.position.y = aiming ? 0.58 : 0.46; e.bow.rotation.z = aiming ? 1.25 : 1.0;
  e.arrow.visible = aiming; e.arrow.position.z = -0.22 * draw;
  e.eyes.scale.y = lerp(e.eyes.scale.y, (timeU.value + e.ph) % 3.1 < 0.12 ? 0.15 : 1, 0.5);
}
// Ram: patrols, paws the ground, then charges in a straight line; a hit throws Pip back along the charge (less with the shield up); stunned against a wall
function updRam(e, dt) {
  const p = S.p, dx = p.x - e.x, dz = p.z - e.z, d = hyp(dx, dz) || 1;
  e.cd -= dt;
  if (e.state === 'patrol') {
    const ox = e.x, oz = e.z;
    moveEnt(e, (Math.sin(e.dir) * 1.0 + e.kx) * dt, (Math.cos(e.dir) * 1.0 + e.kz) * dt);
    if (hyp(e.x - ox, e.z - oz) < 0.4 * dt) e.dir += Math.PI * (0.5 + Math.random());
    if (d < 8 && e.cd <= 0 && !p.dead) { e.state = 'wind'; e.t = 0.7; e.dir = Math.atan2(dx, dz); sfx.windup(); }
  } else if (e.state === 'wind') {
    e.t -= dt; moveEnt(e, e.kx * dt, e.kz * dt);
    e.g.position.x = Math.sin(timeU.value * 70) * 0.045;
    if (e.t <= 0) { e.state = 'charge'; e.t = 1.0; e.cx = Math.sin(e.dir); e.cz = Math.cos(e.dir); }
  } else if (e.state === 'charge') {
    const ox = e.x, oz = e.z;
    moveEnt(e, e.cx * 9 * dt, e.cz * 9 * dt);
    e.t -= dt;
    if (hyp(e.x - ox, e.z - oz) < 9 * dt * 0.5 || e.t <= 0) { e.state = 'stun'; e.t = 1.3; S.shake = Math.max(S.shake, 0.12); burst(e.x + e.cx * 0.4, 0.3, e.z + e.cz * 0.4, 0xffffff, 4, 2); }
  } else {
    e.t -= dt; moveEnt(e, e.kx * dt, e.kz * dt);
    e.g.rotation.z = Math.sin(timeU.value * 12) * 0.14;
    if (e.t <= 0) { e.state = 'patrol'; e.cd = 1.2; e.dir = Math.random() * TAU; e.g.rotation.z = 0; }
  }
  if (d < e.r + p.r + 0.05) {
    const res = hurtPlayer(1, e.x, e.z);
    if (e.state === 'charge' && res !== 'none') {   // p.kx/p.kz decay at 9/s, so the impulse is the distance in tiles: 3 in the open, 1 behind the shield; moveEnt keeps Pip out of solids
      const k = res === 'blocked' ? 9 : 27;
      p.kx = e.cx * k; p.kz = e.cz * k;
      if (res === 'blocked') { e.state = 'stun'; e.t = 1.7; e.kx = -e.cx * 7; e.kz = -e.cz * 7; }
    }
  }
  const moving = e.state === 'patrol' || e.state === 'charge';
  e.ph += dt * (moving ? 18 : 0);
  const sc = moving ? Math.sin(e.ph) : 0;
  e.legs.forEach((l, i) => { l.rotation.x = (i === 0 || i === 3 ? sc : -sc) * 0.5; });   // trot: front-left with back-right
  e.eyes.scale.y = lerp(e.eyes.scale.y, (timeU.value + e.ph) % 3.3 < 0.12 ? 0.15 : 1, 0.5);
}
function splitSpider(e) {
  for (const s of [-1, 1]) {
    const ax = Math.cos(e.dir) * s, az = -Math.sin(e.dir) * s;
    let x = e.x, z = e.z;
    for (const o of [0.45, 0.25]) if (freeAt(e.x + ax * o, e.z + az * o, 0.24)) { x = e.x + ax * o; z = e.z + az * o; break; }   // never inside a solid
    e.scr.enemies.push(makeEnemy(e.scr, e.type, x, z, true, e.sp));
  }
}
const ARROW_MAT = enemyMat({ rough: 0.4 });
function shootArrow(x, z, a, speed, r, dmg) {   // an arrow that points where it flies (the same geometry the archer nocks)
  const m = new THREE.Mesh(ARROW_GEO, ARROW_MAT); m.position.set(x, 0.5, z); m.rotation.y = a; m.castShadow = true; world.add(m);
  S.proj.push({ x, z, r, vx: Math.sin(a) * speed, vz: Math.cos(a) * speed, life: 3.2, dmg, mesh: m });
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

