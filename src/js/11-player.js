// ---- player ----
function updatePlayer(dt) {
  const p = S.p;
  p.inv = Math.max(0, p.inv - dt); p.atkCd = Math.max(0, p.atkCd - dt); p.flash = Math.max(0, p.flash - dt);
  const moving = input.mx !== 0 || input.mz !== 0;
  p.blocking = input.block && p.atk <= 0;
  p.blk = lerp(p.blk, p.blocking ? 1 : 0, 1 - Math.exp(-18 * dt));
  if (p.atk > 0) {
    p.atk -= dt;
    if (!p.atkHit && p.atk <= ATK_DUR - 0.06) { p.atkHit = true; swordHit(); }
  } else if (pressed.has('attack') && p.atkCd <= 0) { p.atk = ATK_DUR; p.atkHit = false; p.atkCd = ATK_CD; sfx.swing(); }
  if (moving && p.atk <= 0.1) p.dir = Math.atan2(input.mx, input.mz);
  const sp = moving ? SPEED * (p.blocking ? 0.45 : 1) * (p.atk > 0 ? 0.3 : 1) : 0;
  p.moving = sp > 0;
  const k = Math.exp(-9 * dt); p.kx *= k; p.kz *= k;
  moveEnt(p, (Math.sin(p.dir) * sp + p.kx) * dt, (Math.cos(p.dir) * sp + p.kz) * dt);
  p.x = clamp(p.x, 0.3, GW - 0.3); p.z = clamp(p.z, 0.3, GH - 0.3);
  updatePush(dt);
  p.root.position.set(p.x, 0, p.z);
  p.root.rotation.y = turn(p.root.rotation.y, p.dir, dt * 22);
}
function idlePose(h, t) {   // the guard pose Pip holds when still: the shop preview shows the same one
  const br = Math.sin(t * 2.2);
  h.shield.position.set(-0.28, 0.45 + br * 0.01, 0.1); h.shield.rotation.set(0, -1.0, 0); h.shield.scale.setScalar(1);
  h.armL.rotation.set(0, 0, -0.14); h.armR.rotation.set(0, 0, 0.14); h.sword.rotation.x = -1.25 + br * 0.05;
  for (let i = 0; i < 2; i++) h.tails[i].rotation.x = 0.18 + Math.sin(t * 5 + i * 1.3) * 0.06;
  h.cape.rotation.x = 0.2 + Math.sin(t * 4.5) * 0.05;
}
function animatePlayer(dt) {
  const p = S.p, t = timeU.value, sm = 1 - Math.exp(-16 * dt);
  p.walk += dt * (p.moving ? 12 : 0);
  p.run = lerp(p.run, p.moving ? 1 : 0, sm);   // blends idle and running poses
  const sw = Math.sin(p.walk) * p.run, br = Math.sin(t * 2.2), idle = 1 - p.run;
  const atk = p.atk > 0, ak = atk ? 1 - p.atk / ATK_DUR : 0;

  p.legL.rotation.x = sw * 0.95; p.legR.rotation.x = -sw * 0.95;
  // body: bob on each step, breathe when idle, lean into the run, crouch behind the shield
  p.body.position.y = Math.abs(Math.sin(p.walk)) * 0.06 * p.run + br * 0.012 * idle - p.blk * 0.04;
  p.body.rotation.x = p.run * 0.14 - p.blk * 0.1;
  p.body.rotation.z = sw * 0.05;
  p.body.scale.y = 1 - br * 0.02 * idle;
  // head counter-bobs, looks around when idle, blinks now and then
  p.head.rotation.x = -p.run * 0.08 + br * 0.03 * idle;
  p.head.rotation.y = Math.sin(t * 0.7) * 0.25 * idle;
  p.head.rotation.z = -sw * 0.04;
  p.eyes.scale.y = lerp(p.eyes.scale.y, t % 3.4 < 0.12 ? 0.15 : 1, 1 - Math.exp(-40 * dt));
  for (let i = 0; i < 2; i++) p.tails[i].rotation.x = 0.18 + p.run * 0.85 + Math.sin(t * 5 + i * 1.3) * (0.06 + p.run * 0.14);   // scarf trails behind
  p.cape.rotation.x = 0.2 + p.run * 0.9 + Math.sin(t * 4.5) * (0.05 + p.run * 0.14);   // the cape lifts a little more than the tails, so they stay between it and the back
  p.armL.rotation.x = -sw * 0.7 - p.blk * 0.9; p.armL.rotation.z = -0.14 - p.blk * 0.25;

  if (atk) {   // short wind-up, then a fast eased sweep from right to left; the torso follows the blade
    const wind = clamp(ak / 0.2, 0, 1), e = 1 - (1 - clamp((ak - 0.2) / 0.5, 0, 1)) ** 3;
    p.armR.rotation.set(-0.3 - Math.sin(ak * Math.PI) * 0.25, lerp(1.5, -1.7, e) * wind, 0.1);
    p.sword.rotation.x = lerp(-1.25, -0.05, wind);
    p.body.rotation.y = lerp(-0.45, 0.55, e) * wind;
    p.body.rotation.x += Math.sin(ak * Math.PI) * 0.22;
    p.body.scale.y = 1 - Math.sin(ak * Math.PI) * 0.08;
    p.slash.visible = true; p.slash.material.opacity = 0.75 * (1 - ak); p.slash.rotation.z = lerp(0.5, -0.5, e); p.slash.scale.setScalar(0.9 + ak * 0.3);
  } else {     // ease back to the guard pose instead of snapping out of the swing
    p.body.rotation.y = lerp(p.body.rotation.y, 0, sm);
    p.armR.rotation.x = lerp(p.armR.rotation.x, sw * 0.7 - p.blk * 0.3, sm);
    p.armR.rotation.y = lerp(p.armR.rotation.y, 0, sm);
    p.armR.rotation.z = 0.14;
    p.sword.rotation.x = lerp(p.sword.rotation.x, -1.25 + br * 0.05, sm);
    p.slash.visible = false;
  }
  p.shield.position.set(lerp(-0.28, 0, p.blk), lerp(0.45, 0.52, p.blk) + br * 0.01 * idle, lerp(0.1, 0.36, p.blk));
  p.shield.rotation.y = lerp(-1.0, 0, p.blk); p.shield.rotation.z = sw * 0.12; p.shield.scale.setScalar(lerp(1, 1.3, p.blk));
  p.root.visible = !(p.inv > 0 && p.flash <= 0 && Math.floor(t * 18) % 2 === 0);
  glow(p.mats, p.flash > 0 ? 0xff4040 : 0x000000, p.flash > 0 ? 0.8 : 0);
}
function hurtPlayer(dmg, sx, sz, unblockable) {
  const p = S.p;
  if (p.inv > 0 || p.dead || S.mode !== 'play' || S.grace > 0) return 'none';   // grace: just crossed into a screen
  const dx = p.x - sx, dz = p.z - sz, d = hyp(dx, dz) || 1;
  if (!unblockable && p.blocking && (-(dx * Math.sin(p.dir) + dz * Math.cos(p.dir))) / d > 0.2) {   // shield faces the source
    p.kx = dx / d * 4; p.kz = dz / d * 4; sfx.clang(); burst(p.x - dx / d * 0.4, 0.5, p.z - dz / d * 0.4, 0xffffff, 5, 2.5);
    return 'blocked';
  }
  p.hp = Math.max(0, p.hp - dmg); p.inv = 1.1; p.flash = 0.2; p.kx = dx / d * 8; p.kz = dz / d * 8; p.atk = 0;
  S.shake = Math.max(S.shake, 0.35); sfx.hurt(); burst(p.x, 0.6, p.z, 0xff3b5c, 6);
  if (p.hp <= 0) { p.dead = true; S.mode = 'dying'; S.endT = 1.6; Sound.play(null); sfx.lose(); }
  return 'hit';
}
function swordHit() {
  const p = S.p, scr = S.screen, fx = Math.sin(p.dir), fz = Math.cos(p.dir), R = 1.5;
  const reach = (x, z, r) => { const dx = x - p.x, dz = z - p.z, d = hyp(dx, dz); return d < R + r && (d < 0.7 || (dx * fx + dz * fz) / d > 0.3); };
  let any = false;
  for (const s of S.screens) if (s.group.visible) for (const e of [...s.enemies]) {   // a copy: the swing that splits a spider must not hit its spiderlings
    if (e.dead || !reach(e.x, e.z, e.r)) continue;
    any = true;
    damageEnemy(e, p.lvl, e.x - p.x, e.z - p.z, false);
  }
  const b = scr.boss;   // the boss lives in scr.boss, not in the enemy list
  if (b && !b.dead && reach(b.x, b.z, b.r)) {
    any = true;
    if (b.vuln) b.hit(p.lvl); else { sfx.tink(); burst(b.x - fx * 0.9, 0.7, b.z - fz * 0.9, 0xffffff, 4, 2); }
  }
  for (const s of S.screens) if (s.group.visible) for (let gz = Math.floor(p.z - 2) - s.oz; gz <= Math.floor(p.z + 2) - s.oz; gz++) for (let gx = Math.floor(p.x - 2) - s.ox; gx <= Math.floor(p.x + 2) - s.ox; gx++) {
    const gi = (s.oz + gz) * GW + s.ox + gx;   // bushes on either side of an open border can be cut
    if (s.bushes.has(gi) && reach(s.ox + gx + 0.5, s.oz + gz + 0.5, 0.45)) cutBush(s, gi);
  }
  for (const q of S.proj) if (reach(q.x, q.z, q.r)) q.life = 0;
  if (any) { S.hitstop = 0.045; S.shake = Math.max(S.shake, 0.14); }
}
function cutBush(scr, gi) {
  const b = scr.bushes.get(gi); scr.bushes.delete(gi); scr.group.remove(b.mesh); S.solid[gi] = 0;
  sfx.bush(); burst(b.x, 0.4, b.z, 0x37b24d, 9);
  const r = Math.random();
  if (r < 0.45) addItem(scr, 'coin', b.x, b.z); else if (r < 0.62) addItem(scr, 'heart', b.x, b.z);
}

