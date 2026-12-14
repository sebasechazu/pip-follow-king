// ---- interaction & dialogue ----
function setPortal(s, open) {   // el portal cambia de aspecto: cerrado (gris, sin remolino) u abierto (gema y remolino del color de su región)
  const pt = s.portal; if (!pt || pt.open === open) return;
  pt.open = open; s.group.remove(pt.mesh);
  pt.mesh = buildPortal(open ? REGION_COLORS[pt.region] : null); pt.mesh.position.set(pt.x - s.ox, 0, pt.z - s.oz); pt.mesh.rotation.y = pt.rot; s.group.add(pt.mesh);
}
function openPortal() {
  for (const s of S.screens) if (s.portal) {
    const on = s.region !== 'centro' || (s.portal.region === 'selva' ? !!(S.flags.quest || S.flags.bossDead) : !!S.flags.bossDead);
    setPortal(s, on);
  }
  saveGame();
}
const portalHasDest = (scr) => CRUCES.some(c => c.de === scr.id && c.portal && c.a);
const TABLON_REGIONS = [
  { id: 'norte', nombre: 'la selva', flag: 'tablon_norte' },
  { id: 'este', nombre: 'el desierto', flag: 'tablon_este' },
  { id: 'oeste', nombre: 'la nieve', flag: 'tablon_oeste' },
  { id: 'sur', nombre: 'la costa', flag: 'tablon_sur' },
];
const tablonActive = (r) => {
  const reg = REGIONS[r.id];
  if (!reg || !reg.screens.some(d => !isDungeon(d.kind))) return false;
  return r.id === 'norte' || !!S.flags.bossDead;
};
const hasNewClothes = () => SHOP.some(c => c.items.some(it => it.need && S.flags[it.need] && !S.p.owned.includes(it.id)));
const BOSS_TALK = { kind: 'boss', label: 'Hablar', x: 0, z: 0 };   // one shared entry: the king moves, so x/z are refreshed every frame from the boss of the current screen
const FEED_TARGET = { kind: 'feed', label: 'Dar pienso', enemy: null, x: 0, z: 0 };
const FOUNTAIN_TARGET = { kind: 'fountain', label: 'Ofrenda', region: null, x: 0, z: 0 };
function ofrendaRegion() {   // primera región con Guardián vivo, bichos vencidos y ofrenda todavía sin usar
  for (const rid of Object.keys(GUARDIAN_REGIONS)) {
    if (!REGIONS[rid]) continue;
    const g = GUARDIAN_REGIONS[rid];
    if (!S.flags[g.bossFlag] && !S.ofrenda[rid] && regionDeadIds(rid).length > 0) return rid;
  }
  return null;
}
function doOfrenda(rid) {
  const p = S.p;
  if (!rid || S.ofrenda[rid] || p.coins < 40) return;
  p.coins -= 40;
  S.ofrenda[rid] = true;
  S.dead = S.dead.filter(id => regionOf(id.split(':')[0]) !== rid);
  if (S.regionState[rid]) { S.regionState[rid].dead = []; S.regionState[rid].ofrenda = true; }
  const f = S.screen.fountains && S.screen.fountains[0];
  if (f) { burst(f.x, 1.0, f.z, 0x7dffb0, 18, 3.5); ringFx(f.x, f.z, 2.4, 0xffd23c); }
  sfx.seal();
  toast('La fuente brilla… ¡volvieron!', 3.2);
  updateHUD(); saveGame();
}
const INTERACT_SVG = {
  talk: '<svg viewBox="0 0 24 24"><path fill="#fff" d="M4 4h16a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H10l-5 4v-4H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z"/></svg>',
  chest: '<svg viewBox="0 0 24 24"><path fill="#fff" d="M4 7a3 3 0 0 1 3-3h10a3 3 0 0 1 3 3v3H4V7zm0 5h7v2h2v-2h7v6a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-6z"/></svg>',
  door: '<svg viewBox="0 0 24 24"><path fill="#fff" d="M6 3h10a2 2 0 0 1 2 2v16H4V5a2 2 0 0 1 2-2zm8 8a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3z"/></svg>',
  sign: '<svg viewBox="0 0 24 24"><path fill="#fff" d="M4 4h16v10H4V4zm7 10h2v7h-2v-7zM7 7v2h10V7H7zm0 4v1.5h7V11H7z"/></svg>',
  hand: '<svg viewBox="0 0 24 24"><path fill="#fff" d="M12 2a2 2 0 0 1 2 2v6h1a2 2 0 0 1 2 2v1.5l1.3-.7a1.5 1.5 0 0 1 2 2l-2.6 5.2A3 3 0 0 1 15 22H9.5a3.5 3.5 0 0 1-3.2-2.1L4 14.5a1.5 1.5 0 0 1 2.4-1.7L8 14V5a2 2 0 0 1 2-2h2z"/></svg>',
};
const interactIcon = (b) => !b ? INTERACT_SVG.talk
  : b.kind === 'chest' ? INTERACT_SVG.chest
  : (b.kind === 'door' || b.kind === 'houseDoor') ? INTERACT_SVG.door
  : (b.kind === 'sign' || b.kind === 'tablon') ? INTERACT_SVG.sign
  : (b.kind === 'npc' || b.kind === 'boss') ? INTERACT_SVG.talk
  : INTERACT_SVG.hand;
function updateInteraction() {
  const p = S.p; let best = null, bd = 1.35;
  for (const s of S.screens) if (s.group.visible) for (const it of s.interact) { if (it.open && !(it.kind === 'portal' && !portalHasDest(s))) continue; const d = hyp(p.x - it.x, p.z - it.z); if (d < bd) { bd = d; best = it; } }   // signs, chests and villagers on either side of an open border
  for (const s of S.screens) if (s.group.visible) for (const e of s.enemies) {
    if (e.dead || e.peace !== 'sleep') continue;
    const d = hyp(p.x - e.x, p.z - e.z) - e.r;
    if (d < bd) { bd = d; FEED_TARGET.enemy = e; FEED_TARGET.x = e.x; FEED_TARGET.z = e.z; best = FEED_TARGET; }
  }
  const f = S.screen.fountains && S.screen.fountains[0];
  if (f) {
    const rid = ofrendaRegion();
    if (rid) {
      const d = hyp(Math.max(0, Math.abs(p.x - f.x) - 1.5), Math.max(0, Math.abs(p.z - f.z) - 1.5));
      if (d < bd) { bd = d; FOUNTAIN_TARGET.region = rid; FOUNTAIN_TARGET.x = f.x; FOUNTAIN_TARGET.z = f.z; best = FOUNTAIN_TARGET; }
    }
  }
  const k = S.screen.boss;   // he is solid (Pip stops 1.43 from his centre), so the same reach is measured from his body
  if (k && k.talk && !k.duel && regionPeaceReady(S.region.id) && k.state !== 'dying') { BOSS_TALK.x = k.x; BOSS_TALK.z = k.z; const d = hyp(p.x - k.x, p.z - k.z) - k.r; if (d < bd) { bd = d; best = BOSS_TALK; } }
  if (best !== S.target) {
    S.target = best; $('bC').classList.toggle('hot', !!best); $('bC').innerHTML = interactIcon(best);
    if (best) promptEl.innerHTML = ($('touch').classList.contains('hidden') ? '<b>E</b> ' : '') + best.label;
  }
  promptEl.classList.toggle('on', !!best);   // every frame, so the prompt comes back after a dialogue closes
  if (best && pressed.has('interact')) doInteract(best);
}
function hidePrompt() { S.target = null; $('bC').classList.remove('hot'); $('bC').innerHTML = INTERACT_SVG.talk; promptEl.classList.remove('on'); }
function doInteract(it) {
  const p = S.p;
  S.talk = (it.kind === 'npc' || it.kind === 'portal') ? it : null;   // conversaciones y portales acercan la cámara
  if (it.kind === 'npc' || it.kind === 'boss') {
    p.dir = Math.atan2(it.x - p.x, it.z - p.z); p.root.rotation.y = p.dir;
    const who = it.kind === 'boss' ? S.screen.boss : it;
    if (who) { who.dir = Math.atan2(p.x - who.x, p.z - who.z); if (who.root) who.root.rotation.y = who.dir; }
  }
  if (it.kind === 'npc') say(it.name, TALK[it.id](), it.after);
  else if (it.kind === 'sign') say('Cartel', it.text);
  else if (it.kind === 'chest') {
    it.open = true; sfx.door(); burst(it.x, 0.6, it.z, 0xffd23c, 10, 3);
    if (it.content === 'heart') { p.maxHp += 2; p.hp = p.maxHp; sfx.heart(); toast('¡Obtuviste un contenedor de corazón!'); } else { p.coins += 20; sfx.coin(); toast('¡Encontraste 20 monedas!'); }
    saveGame();
  } else if (it.kind === 'lever') {
    const scr = S.screen;
    scr.tideHigh = !scr.tideHigh;
    for (const lv of scr.levers) lv.stick.rotation.z = scr.tideHigh ? 0.45 : -0.45;
    for (const tt of scr.tideTiles) { S.solid[tt.gi] = scr.tideHigh ? 1 : 0; tt.mesh.visible = scr.tideHigh; }
    sfx.gate(); S.shake = 0.2; toast(scr.tideHigh ? '¡Subió el agua!' : '¡Bajó el agua! Se abrió el paso.');
  } else if (it.kind === 'door') {
    if (!p.hasKey) { say('Puerta cerrada', ['Está bien cerrada. Una llave pequeña debe de estar escondida en algún lugar del templo.']); return; }
    it.open = true; S.solid[it.gi] = 0; p.hasKey = false; S.flags[S.screen.doorFlag || 'door'] = true; sfx.gate(); toast('¡La puerta se abre con un chirrido!'); S.shake = 0.3; saveGame();
  } else if (it.kind === 'portal') say('Portal', [it.open ? 'Todavía no se puede pasar.' : 'Este portal está apagado.']);
  else if (it.kind === 'centerPortal') {
    const playEnding = () => say('Portal del centro', [
      'Pip sopla el silbato…',
      '…y desde muy lejos, otro silbido contesta.',
      'Pip: ¡Papá!',
      'Pip nació del otro lado de ese portal.',
      'Y su papá fue a buscar por qué.',
      'Continuará…',
    ], () => showEnd(true));
    if (S.flags.pacificoSelva && S.flags.pacificoDesierto && S.flags.pacificoNieve && S.flags.pacificoCosta) {
      say('La fuente', [
        'Los cuatro Guardianes visitan la fuente.',
        'Rey: Tu papá nos pidió que te cuidáramos.',
        'Oso: Dijo que ibas a hacer amigos antes que enemigos.',
      ], playEnding);
    } else playEnding();
  }
  else if (it.kind === 'tablon') {
    const pendientes = TABLON_REGIONS.filter(r => tablonActive(r) && !S.flags[r.flag]);
    const listos = pendientes.filter(r => (S.bushCut[r.id] || 0) >= 15);
    const nueva = hasNewClothes();
    if (listos.length) {
      const lines = ['¡Buen trabajo! Tomá tus monedas.'];
      if (nueva) lines.push('¡Hay ropa nueva en la tienda de Mila!');
      say('Tablón', lines, () => {
        const premio = listos.length * 20;
        p.coins += premio;
        for (const r of listos) S.flags[r.flag] = true;
        sfx.coin(); toast(`¡Ganaste ${premio} monedas!`); updateHUD(); saveGame();
      });
    } else if (pendientes.length) {
      const r = pendientes[0], lines = [`Pedido de ${r.nombre}: cortá 15 arbustos. Premio: 20 monedas.`];
      if (nueva) lines.push('¡Hay ropa nueva en la tienda de Mila!');
      say('Tablón', lines);
    } else {
      say('Tablón', nueva ? ['¡Hay ropa nueva en la tienda de Mila!'] : ['¡Buen trabajo! No quedan pedidos por ahora.']);
    }
  }
  else if (it.kind === 'houseDoor') enterHouse();
  else if (it.kind === 'feed') {
    if (p.pienso <= 0) { toast('Te quedaste sin pienso.'); sfx.tink(); }
    else feedEnemy(it.enemy);
  } else if (it.kind === 'piensoTree') {
    if (p.pienso >= PIENSO_MAX) { toast('Ya llevás el máximo de pienso (' + PIENSO_MAX + ').'); return; }
    const got = Math.min(3, PIENSO_MAX - p.pienso);
    p.pienso += got; it.open = true; if (it.fruits) it.fruits.visible = false;
    sfx.acorn(); burst(it.x, 1.4, it.z, 0xd9a441, 10, 3);
    toast('¡Recogiste ' + got + ' de pienso!'); updateHUD(); saveGame();
  } else if (it.kind === 'fountain') {
    const rid = it.region, canPay = p.coins >= 40;
    say('Fuente', ['¿Dejás 40 monedas? Los bichos que venciste van a volver.'], null, [
      { label: canPay ? 'Dejar 40 monedas' : 'Te faltan ' + (40 - p.coins) + ' monedas', disabled: !canPay, action: () => doOfrenda(rid) },
      { label: 'Ahora no', alt: true, action: null },
    ]);
  } else if (it.kind === 'boss') {
    const b = S.screen.boss; if (!b) return;
    if (S.screen.bossKind === 'escorpion') {
      say('Escorpión', ['Ssss… No me gusta que me molesten. ¿Qué querés?'], null, [
        { label: 'Pedir la gema', action: () => say('Escorpión', ['Sos bueno con los míos. Tomá la gema.'], () => guardianReward('este', true, false)) },
        { label: 'Pelear', alt: true, action: () => say('Escorpión', ['¡A ver si sos tan rápido!'], () => { b.duel = true; b.state = 'idle'; b.sub = 0; b.t = 0.9; b.y = 0; b.root.visible = true; b.mark.visible = false; S.grace = 0.8; }) },
      ]);
      return;
    }
    if (S.screen.bossKind === 'oso') {
      say('Oso', ['Grrr… Me despertaron de la siesta. ¿Qué pasa?'], null, [
        { label: 'Pedir la gema', action: () => say('Oso', ['Cuidaste a mis amigos. Tomá, y dejame dormir.'], () => guardianReward('oeste', true, false)) },
        { label: 'Pelear', alt: true, action: () => say('Oso', ['¡Grrr! ¡Juguemos fuerte!'], () => { b.duel = true; b.state = 'idle'; b.sub = 0; b.t = 0.8; S.grace = 0.8; }) },
      ]);
      return;
    }
    if (S.screen.bossKind === 'cangrejo') {
      say('Cangrejo', ['¡Clac, clac! ¿Venís a sacarme mi concha?'], null, [
        { label: 'Pedir la gema', action: () => say('Cangrejo', ['Sos amable. Tomá la gema.'], () => guardianReward('sur', true, false)) },
        { label: 'Pelear', alt: true, action: () => say('Cangrejo', ['¡Clac! ¡No me vas a rodear!'], () => { b.duel = true; b.state = 'chase'; b.sub = 0; b.t = 1.4; S.grace = 0.8; }) },
      ]);
      return;
    }
    say('Rey Gloomcrown', [
      '¿Querés hablar? Nadie me habla sin gritar.',
      'Vi que cuidaste a mis bichos. ¿Qué buscás?',
    ], null, [
      { label: 'Pedir la gema', action: () => say('Rey Gloomcrown', ['Es para ayudar a tu pueblo… Tomá. Me vuelvo a dormir.'], () => kingReward(true, false)) },
      { label: 'Pelear', alt: true, action: () => say('Rey Gloomcrown', ['¡Ja! Un duelo entre amigos. ¡Vamos!'], () => { b.duel = true; b.state = 'idle'; b.sub = 0; b.t = 0.9; b.y = 0; b.mark.visible = false; S.grace = 0.8; }) },
    ]);
  }
}
// The untyped rest stays hidden in place, so the box has the size of the whole line from the start.
function typeLine(line, n) { $('dlgtext').replaceChildren(line.slice(0, n), Object.assign(document.createElement('span'), { className: 'rest', textContent: line.slice(n) })); }
function say(name, lines, done, choices) {
  S.mode = 'dialog'; S.p.moving = false; S.p.dash = 0;
  S.dlg = { name, lines, i: 0, n: 0, done, choices: choices || null, choose: false };
  $('dlgname').textContent = name; typeLine(lines[0], 0);
  $('dlg').classList.remove('hidden', 'choose');
  $('dlgopts').classList.add('hidden'); $('dlgopts').replaceChildren();
  $('dlgnext').classList.remove('hidden');
  promptEl.classList.remove('on');
}
function showDlgChoices(d) {
  d.choose = true;
  $('dlg').classList.add('choose');
  $('dlgnext').classList.add('hidden');
  const btns = d.choices.map((c) => {
    const b = document.createElement('button'); b.type = 'button';
    b.className = 'btn' + (c.alt ? ' alt' : '');
    b.textContent = c.label; b.disabled = !!c.disabled;
    b.addEventListener('click', (e) => { e.stopPropagation(); pickDlgChoice(c); });
    return b;
  });
  $('dlgopts').replaceChildren(...btns);
  $('dlgopts').classList.remove('hidden');
  (btns.find(b => !b.disabled) || btns[0])?.focus();
}
function pickDlgChoice(c) {
  if (!S.dlg || !S.dlg.choose || c.disabled) return;
  $('dlg').classList.add('hidden'); $('dlg').classList.remove('choose');
  $('dlgopts').classList.add('hidden'); $('dlgopts').replaceChildren();
  $('dlgnext').classList.remove('hidden');
  S.dlg = null; S.talk = null; S.mode = 'play'; pressed.clear();
  if (document.activeElement instanceof HTMLButtonElement) document.activeElement.blur();
  sfx.blip();
  if (c.action) c.action();
  updateHUD(); setObjective(); saveGame();
}
function updateDialog(dt) {
  const d = S.dlg, line = d.lines[d.i];
  if (d.choose) return;
  if (d.n < line.length) {
    const before = Math.floor(d.n); d.n = Math.min(line.length, d.n + dt * 50);
    if (Math.floor(d.n) > before) { typeLine(line, Math.floor(d.n)); if (Math.floor(d.n) % 3 === 0) sfx.blip(); }
  }
  if (d.choices && d.i === d.lines.length - 1 && d.n >= line.length) { showDlgChoices(d); return; }
  if (pressed.has('interact') || pressed.has('attack')) {
    if (d.n < line.length) {
      d.n = line.length; typeLine(line, d.n);
      if (d.choices && d.i === d.lines.length - 1) showDlgChoices(d);
    } else if (++d.i >= d.lines.length) {
      $('dlg').classList.add('hidden'); S.dlg = null; S.talk = null; S.mode = 'play';
      if (d.done) d.done();
      updateHUD(); setObjective(); saveGame();
    } else { d.n = 0; typeLine(d.lines[d.i], 0); }
  }
}

