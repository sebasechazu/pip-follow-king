// ---- items ----
function addItem(scr, kind, x, z, perm) {
  const mesh = makeItemMesh(kind); mesh.position.set(x - scr.ox, 0.35, z - scr.oz); scr.group.add(mesh);
  const it = { kind, x, z, mesh, perm: !!perm, t: Math.random() * 6 }; scr.items.push(it);
  return it;
}
function updateItems(dt) {
  const p = S.p, scr = S.screen;
  for (let i = scr.items.length - 1; i >= 0; i--) {
    const it = scr.items[i]; it.t += dt;
    it.mesh.position.y = 0.35 + Math.sin(it.t * 3) * 0.07; it.mesh.rotation.y = it.t * 2.5;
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

