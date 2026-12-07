// ---- items ----
function addItem(scr, kind, x, z, perm) {
  const mesh = makeItemMesh(kind); mesh.position.set(x - scr.ox, 0, z - scr.oz); scr.group.add(mesh); animateItem(mesh, 0);
  const it = { kind, x, z, mesh, perm: !!perm, t: Math.random() * 6 }; scr.items.push(it);
  return it;
}
function animateItem(mesh, t) {   // the body floats facing the camera and sways (never edge-on); the ring pulses; the glint flashes every 2.4 s
  const { body, glint, ring } = mesh.userData, k = t % 2.4;
  body.position.y = 0.36 + Math.sin(t * 3) * 0.05; body.rotation.set(-TILT, Math.sin(t * 2.2) * 0.42, 0);
  ring.scale.setScalar(0.25 + (Math.sin(t * 4) * 0.5 + 0.5) * 0.07);
  glint.visible = k < 0.5; glint.scale.setScalar(0.2 + Math.sin(k / 0.5 * Math.PI) * 0.4);
}
function updateItems(dt) {
  const p = S.p;
  for (const scr of S.screens) if (scr.group.visible) for (let i = scr.items.length - 1; i >= 0; i--) {   // also the screens in view, so a border does not hide a pickup
    const it = scr.items[i]; it.t += dt;
    animateItem(it.mesh, it.t);
    if (hyp(p.x - it.x, p.z - it.z) > 0.6 || p.dead) continue;
    if (it.kind === 'heart' && p.hp >= p.maxHp) continue;
    if (it.kind === 'coin') { p.coins++; sfx.coin(); }
    else if (it.kind === 'heart') { p.hp = Math.min(p.maxHp, p.hp + 2); sfx.heart(); }
    else if (it.kind === 'acorn') { p.acorns++; sfx.acorn(); toast(`¡Bellota dorada! (${p.acorns}/6)`); }
    else if (it.kind === 'key') { p.hasKey = true; sfx.key(); toast('¡Obtuviste la llave pequeña!'); setObjective(); }
    if (it.perm) S.taken.push(tileId(scr, it.x, it.z));
    scr.group.remove(it.mesh); scr.items.splice(i, 1);
    saveGame();
  }
}

