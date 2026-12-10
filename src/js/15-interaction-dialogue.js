// ---- interaction & dialogue ----
function setPortal(s, open) {   // el portal cambia de aspecto: cerrado (gris, sin remolino) u abierto (gema y remolino del color de su región)
  const pt = s.portal; if (!pt || pt.open === open) return;
  pt.open = open; s.group.remove(pt.mesh);
  pt.mesh = buildPortal(open ? REGION_COLORS[pt.region] : null); pt.mesh.position.set(pt.x - s.ox, 0, pt.z - s.oz); pt.mesh.rotation.y = pt.rot; s.group.add(pt.mesh);
}
function openPortal() { const s = S.screens.find(x => x.portal); if (s) { setPortal(s, true); saveGame(); } }
const BOSS_TALK = { kind: 'boss', label: 'Hablar', x: 0, z: 0 };   // one shared entry: the king moves, so x/z are refreshed every frame from the boss of the current screen
function updateInteraction() {
  const p = S.p; let best = null, bd = 1.35;
  for (const s of S.screens) if (s.group.visible) for (const it of s.interact) { if (it.open) continue; const d = hyp(p.x - it.x, p.z - it.z); if (d < bd) { bd = d; best = it; } }   // signs, chests and villagers on either side of an open border
  const k = S.screen.boss;   // he is solid (Pip stops 1.43 from his centre), so the same reach is measured from his body
  if (k && k.talk && S.flags.encargoDone && k.state !== 'dying') { BOSS_TALK.x = k.x; BOSS_TALK.z = k.z; const d = hyp(p.x - k.x, p.z - k.z) - k.r; if (d < bd) { bd = d; best = BOSS_TALK; } }
  if (best !== S.target) { S.target = best; $('bC').classList.toggle('hot', !!best); if (best) promptEl.innerHTML = ($('touch').classList.contains('hidden') ? '<b>E</b> ' : '') + best.label; }
  promptEl.classList.toggle('on', !!best);   // every frame, so the prompt comes back after a dialogue closes
  if (best && pressed.has('interact')) doInteract(best);
}
function hidePrompt() { S.target = null; $('bC').classList.remove('hot'); promptEl.classList.remove('on'); }
function doInteract(it) {
  const p = S.p;
  S.talk = it.kind === 'npc' ? it : null;   // only conversations with people zoom the camera
  if (it.kind === 'npc') { p.dir = Math.atan2(it.x - p.x, it.z - p.z); say(it.name, TALK[it.id](), it.after); }
  else if (it.kind === 'sign') say('Cartel', it.text);
  else if (it.kind === 'chest') {
    it.open = true; sfx.door(); burst(it.x, 0.6, it.z, 0xffd23c, 10, 3);
    if (it.content === 'heart') { p.maxHp += 2; p.hp = p.maxHp; sfx.heart(); toast('¡Obtuviste un contenedor de corazón!'); } else { p.coins += 20; sfx.coin(); toast('¡Encontraste 20 monedas!'); }
    saveGame();
  } else if (it.kind === 'door') {
    if (!p.hasKey) { say('Puerta cerrada', ['Está bien cerrada. Una llave pequeña debe de estar escondida en algún lugar del templo.']); return; }
    it.open = true; S.solid[it.gi] = 0; p.hasKey = false; S.flags.door = true; sfx.gate(); toast('¡La puerta se abre con un chirrido!'); S.shake = 0.3; saveGame();
  } else if (it.kind === 'portal') say('Portal', ['Este portal está apagado.']);
  else if (it.kind === 'boss') say('Rey Gloomcrown', [
    '¿Hablar? Hace siglos que nadie me habla sin gritar.',
    'Ya no tengo fuerzas para pelear, Pip. Me dormí bajo el cerro demasiado tiempo.',
    'Vuelvo a dormir. Ustedes cuiden el bosque.',
  ], () => {   // peaceful ending: same clean-up as his death, no damage and no drops
    const s = S.screen, b = s.boss;
    S.flags.pacifico = true; S.flags.bossDead = true;
    if (b) { s.group.remove(b.root); world.remove(b.mark); b.mark.material.dispose(); s.boss = null; $('bossbar').classList.add('hidden'); }
    for (const e of s.enemies) { burst(e.x, 0.5, e.z, e.color, 10, 3.5); s.group.remove(e.root); for (const m of e.mats) m.dispose(); }   // the toads he summoned fade away with him: no drop, no hit sound, not recorded in S.dead
    s.enemies.length = 0;
    S.mode = 'winwait'; S.endT = 1.2; Sound.play(null);
  });
}
// The untyped rest stays hidden in place, so the box has the size of the whole line from the start.
function typeLine(line, n) { $('dlgtext').replaceChildren(line.slice(0, n), Object.assign(document.createElement('span'), { className: 'rest', textContent: line.slice(n) })); }
function say(name, lines, done) {
  S.mode = 'dialog'; S.p.moving = false; S.dlg = { name, lines, i: 0, n: 0, done };
  $('dlgname').textContent = name; typeLine(lines[0], 0); $('dlg').classList.remove('hidden'); promptEl.classList.remove('on');
}
function updateDialog(dt) {
  const d = S.dlg, line = d.lines[d.i];
  if (d.n < line.length) {
    const before = Math.floor(d.n); d.n = Math.min(line.length, d.n + dt * 50);
    if (Math.floor(d.n) > before) { typeLine(line, Math.floor(d.n)); if (Math.floor(d.n) % 3 === 0) sfx.blip(); }
  }
  if (pressed.has('interact') || pressed.has('attack')) {
    if (d.n < line.length) { d.n = line.length; typeLine(line, d.n); }
    else if (++d.i >= d.lines.length) { $('dlg').classList.add('hidden'); S.dlg = null; S.mode = 'play'; if (d.done) d.done(); updateHUD(); setObjective(); saveGame(); }
    else { d.n = 0; typeLine(d.lines[d.i], 0); }
  }
}

