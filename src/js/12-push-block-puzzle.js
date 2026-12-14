// ---- push-block puzzle ----
function updatePush(dt) {
  const p = S.p, fx = Math.round(Math.sin(p.dir)), fz = Math.round(Math.cos(p.dir));
  if (!(p.moving && (fx === 0 || fz === 0) && !p.blocking && p.dash <= 0)) { p.pushT = 0; return; }
  const ax = p.x + fx * 0.06, az = p.z + fz * 0.06;
  for (const b of S.screen.blocks) {
    if (Math.abs(ax - b.x) < p.r + b.hx && Math.abs(az - b.z) < p.r + b.hz) {
      p.pushT += dt;
      if (p.pushT > 0.12) { p.pushT = 0; pushBlock(b, fx, fz); }
      return;
    }
  }
  p.pushT = 0;
}
function canBlockEnter(scr, b, gx, gz) {
  const gi = gz * GW + gx, tx = gx + 0.5, tz = gz + 0.5;
  if (gx <= scr.ox || gz <= scr.oz || gx >= scr.ox + SW - 1 || gz >= scr.oz + SH - 1) return false;   // a block stays off the outer ring of its room: it could wall the way in from outside or sit on the gate
  if (scr.resets.some(r => r.gx === gx && r.gz === gz)) return false;   // never on the reset plate: that plate is the way out of a botched puzzle
  if (S.solid[gi] || scr.blocks.some(o => o !== b && Math.floor(o.x) === gx && Math.floor(o.z) === gz)) return false;
  if (scr.enemies.some(e => Math.abs(e.x - tx) < 0.45 + e.r && Math.abs(e.z - tz) < 0.45 + e.r) || (scr.boss && hyp(scr.boss.x - tx, scr.boss.z - tz) < 1.7)) return false;
  if (S.screens.some(s => s.group.visible && s.items.some(it => Math.abs(it.x - tx) < 0.6 && Math.abs(it.z - tz) < 0.6)) || scr.npcs.some(n => Math.abs(n.x - tx) < 0.8 && Math.abs(n.z - tz) < 0.8)) return false;   // any item, loose or permanent, on either side of a border
  return true;
}
function pushBlock(b, fx, fz) {
  const scr = S.screen;
  let gx = Math.floor(b.x) + fx, gz = Math.floor(b.z) + fz, steps = 1;
  if (!canBlockEnter(scr, b, gx, gz)) return;
  while (S.map[gz * GW + gx] === '_' && canBlockEnter(scr, b, gx + fx, gz + fz)) { gx += fx; gz += fz; steps++; }   // sobre hielo se desliza hasta salir o chocar
  const gi = gz * GW + gx, tx = gx + 0.5, tz = gz + 0.5;
  S.solid[Math.floor(b.z) * GW + Math.floor(b.x)] = 0;
  b.ax = b.x; b.az = b.z; b.x = tx; b.z = tz; b.at = 0.12 + steps * 0.04; S.solid[gi] = 1;
  sfx.push(); checkSwitches(scr);
}
function checkSwitches(scr) {
  let all = !scr.clear || scr.spawns.every(sp => S.dead.includes(sp.id) || S.pacified.includes(sp.id));   // `clear: true` rooms also want every enemy of the room dead or pacified
  for (const s of scr.switches) {
    const on = scr.blocks.some(b => Math.floor(b.x) === s.gx && Math.floor(b.z) === s.gz);
    if (on !== s.pressed) { s.pressed = on; s.mesh.material.color.set(on ? 0x4cd964 : 0xe5484d); s.mesh.position.y = on ? 0.02 : 0.04; sfx.click(); }
    if (!on) all = false;
  }
  if (scr.timedPlates.length && !scr.switches.length && !scr.clear) all = false;   // las salas solo con placa de tiempo no marcan solved permanente
  if (all && !scr.solved && scr.gates.length) {
    scr.solved = true;
    for (const g of scr.gates) { g.open = true; S.solid[g.gi] = 0; }
    if (S.screen === scr) { sfx.gate(); toast('¡La reja se abre con un chirrido!'); S.shake = 0.3; saveGame(); }   // solved from the next room over: it opens quietly, the save comes when Pip walks in
  }
}
function setTimedGate(scr, open) {
  for (const g of scr.gates) { g.open = open; S.solid[g.gi] = open ? 0 : 1; }
  for (const tp of scr.timedPlates) { tp.mesh.material.color.set(open ? 0x4cd964 : 0xf2a03d); tp.mesh.position.y = open ? 0.02 : 0.07; }
}
function updatePlates(dt = 0) {   // placas violeta (reinicio) y placas ámbar con tiempo (abren la reja por unos segundos)
  const p = S.p, scr = S.screen, tx = Math.floor(p.x), tz = Math.floor(p.z);
  for (const r of scr.resets) {
    if (r.gx !== tx || r.gz !== tz || scr.solved || scr.blocks.every(b => b.x === b.home.x && b.z === b.home.z)) continue;
    for (const b of scr.blocks) {
      S.solid[Math.floor(b.z) * GW + Math.floor(b.x)] = 0;
      b.ax = b.x; b.az = b.z; b.x = b.home.x; b.z = b.home.z; b.at = 0.25;
      S.solid[Math.floor(b.z) * GW + Math.floor(b.x)] = 1;
    }
    checkSwitches(scr); sfx.gate(); toast('Los bloques vuelven a su lugar.');
  }
  for (const tp of scr.timedPlates) {
    if (tp.gx === tx && tp.gz === tz) {
      const wasOff = scr.gateTimer <= 0;
      scr.gateTimer = scr.gateDur; scr.gateBeep = 0.35;
      setTimedGate(scr, true);
      if (wasOff) { sfx.gate(); S.shake = Math.max(S.shake, 0.15); }
    }
  }
  for (const s of S.screens) {
    if (!s.group.visible || !s.timedPlates.length || s.solved) continue;
    if (s !== scr && s.gateTimer <= 0 && s.gates.some(g => !g.open && hyp(p.x - g.x, p.z - g.z) < 1.15)) {
      s.gateTimer = 2.2; s.gateBeep = 0.35; setTimedGate(s, true); sfx.gate();
    }
    if (s.gateTimer <= 0) continue;
    s.gateTimer -= dt;
    if (s === scr && s.gateTimer < 1.3 && s.gateTimer > 0) {
      s.gateBeep -= dt;
      if (s.gateBeep <= 0) { s.gateBeep = 0.32; sfx.click(); }
      const blink = Math.floor(s.gateTimer * 8) % 2 === 0;
      for (const tp of s.timedPlates) tp.mesh.material.color.set(blink ? 0xffd23c : 0xe5484d);
    }
    if (s.gateTimer <= 0) {
      if (s.gates.some(g => hyp(p.x - g.x, p.z - g.z) < 0.72)) { s.gateTimer = 0.15; continue; }
      s.gateTimer = 0; setTimedGate(s, false); sfx.gate();
    }
  }
}

