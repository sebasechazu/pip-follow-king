// ---- interaction & dialogue ----
function openSeal() { const s = S.screens.find(x => x.hasSeal); if (s.seal && !s.seal.open) { s.seal.open = true; S.solid[s.seal.gi] = 0; saveGame(); } }
function updateInteraction() {
  const p = S.p; let best = null, bd = 1.35;
  for (const s of S.screens) if (s.group.visible) for (const it of s.interact) { if (it.open) continue; const d = hyp(p.x - it.x, p.z - it.z); if (d < bd) { bd = d; best = it; } }   // signs, chests and villagers on either side of an open border
  if (best !== S.target) { S.target = best; $('bC').classList.toggle('hot', !!best); if (best) promptEl.innerHTML = ($('touch').classList.contains('hidden') ? '<b>E</b> ' : '') + best.label; }
  promptEl.classList.toggle('on', !!best);   // every frame, so the prompt comes back after a dialogue closes
  if (best && pressed.has('interact')) doInteract(best);
}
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
    if (!p.hasKey) { say('Puerta cerrada', ['Está bien cerrada. Una llave pequeña debe de estar escondida en algún lugar del Hollow.']); return; }
    it.open = true; S.solid[it.gi] = 0; p.hasKey = false; S.flags.door = true; sfx.gate(); toast('¡La puerta se abre con un chirrido!'); S.shake = 0.3; saveGame();
  } else if (it.kind === 'seal') say('Sello extraño', ['Un sello resplandeciente cierra la boca de la cueva. Quizá la anciana de la aldea sepa cómo romperlo.']);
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

