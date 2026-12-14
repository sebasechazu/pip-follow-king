// ============================================================
//  UI, INPUT, MAIN LOOP
// ============================================================
const promptEl = $('prompt'), toastEl = $('toast');
const heartSVG = (v) => `<svg viewBox="0 0 24 24"><defs><linearGradient id="hg${v}" x1="0" x2="1" y1="0" y2="0"><stop offset="50%" stop-color="${v ? '#ff3b5c' : '#4a4f66'}"/><stop offset="50%" stop-color="${v === 2 ? '#ff3b5c' : '#4a4f66'}"/></linearGradient></defs><path fill="url(#hg${v})" stroke="#1b2033" stroke-width="1.6" d="M12 21s-7.5-4.6-10-9.3C.3 8.3 2 4.5 5.6 4.5c2 0 3.4 1 4.4 2.4h4c1-1.4 2.4-2.4 4.4-2.4 3.6 0 5.3 3.8 3.6 7.2C19.5 16.4 12 21 12 21z"/></svg>`;
function updateHUD() {
  const p = S.p, hasDash = !!S.flags.bossDead, dashCd = p.dash > 0 || p.dashCd > 0, hasClub = !!S.flags.garrote, isClub = hasClub && p.weapon === 'club';
  const key = [p.hp, p.maxHp, p.coins, p.acorns, p.pienso, p.hasKey, p.lvl, hasDash, dashCd, hasClub, isClub].join();
  if (key === hudKey) return;
  hudKey = key;
  let h = ''; for (let i = 0; i < p.maxHp / 2; i++) h += heartSVG(clamp(p.hp - i * 2, 0, 2));
  $('hearts').innerHTML = h; $('coins').textContent = p.coins; $('acorns').textContent = p.acorns;
  $('pienso').textContent = p.pienso; $('piensopill').classList.toggle('off', !hasClub && p.pienso <= 0);
  $('keypill').classList.toggle('off', !p.hasKey); $('swpill').classList.toggle('off', p.lvl < 2); $('swpill').classList.toggle('lvl3', p.lvl >= 3);
  $('bD').classList.toggle('hidden', !hasDash); $('bD').classList.toggle('cd', dashCd);
  if (!MUESTRA_ON) {
    $('bW').classList.toggle('hidden', !hasClub); $('bW').classList.toggle('club', isClub);
    $('bW').innerHTML = isClub ? SVG_GARROTE : SVG_ESPADA;
    $('bA').innerHTML = isClub ? SVG_GARROTE : SVG_ESPADA;
  }
}
function toast(msg, dur = 2.6) { toastEl.textContent = msg; toastEl.classList.add('on'); S.toastT = dur; }
const REGION_MISSIONS = {
  centro: [
    { texto: 'Hablá con Marla', hecha: (f) => f.quest },
    { texto: 'Cruzá el portal verde, al norte', hecha: (f) => f.selva || f.entered || f.bossDead },
  ],
  norte: [
    { texto: 'Buscá la llave pequeña', hecha: (f, p) => p.hasKey || f.door || f.bossDead },
    { texto: 'Abrí la puerta del templo', hecha: (f) => f.door || f.bossDead },
    { texto: 'Vencé al Rey Gloomcrown', hecha: (f) => f.bossDead },
  ],
  este: [
    { texto: 'Buscá la llave pequeña', hecha: (f, p) => p.hasKey || f.doorEste || f.escorpionDead },
    { texto: 'Abrí la puerta de la pirámide', hecha: (f) => f.doorEste || f.escorpionDead },
    { texto: 'Vencé al Escorpión', hecha: (f) => f.escorpionDead },
  ],
  oeste: [
    { texto: 'Buscá la llave pequeña', hecha: (f, p) => p.hasKey || f.doorOeste || f.osoDead },
    { texto: 'Abrí la puerta del castillo', hecha: (f) => f.doorOeste || f.osoDead },
    { texto: 'Vencé al Oso', hecha: (f) => f.osoDead },
  ],
  sur: [
    { texto: 'Buscá la llave pequeña', hecha: (f, p) => p.hasKey || f.doorSur || f.cangrejoDead },
    { texto: 'Abrí la puerta de la fortaleza', hecha: (f) => f.doorSur || f.cangrejoDead },
    { texto: 'Vencé al Cangrejo', hecha: (f) => f.cangrejoDead },
  ],
};
function objective() {
  const f = S.flags, p = S.p, rid = S.region ? S.region.id : 'centro';
  const list = REGION_MISSIONS[rid] || [];
  const m = list.find((x) => !x.hecha(f, p));
  if (m) return m.texto;
  if (rid === 'centro') {
    const rem = REGION_ORDER.length - gemasEncendidas().length;
    return rem > 1 ? `Quedan ${rem} Guardianes` : rem === 1 ? 'Queda 1 Guardián' : 'Cruzá el portal del centro';
  }
  return '';
}
function setObjective() { $('obj').textContent = objective(); }
function showEnd(win) {
  const p = S.p, secs = Math.round(S.time);
  S.mode = win ? 'win' : 'over';
  $('end').classList.remove('hidden'); $('end').classList.toggle('lose', !win);
  $('endtitle').textContent = win ? '¡Victoria!' : '¡Uy!';
  const winText = S.flags.pacifico
    ? 'Los cuatro Guardianes volvieron a la calma y la fuente brilla otra vez.'
    : '¡Los cuatro Guardianes volvieron a la calma y la fuente brilla otra vez!';
  $('endtext').innerHTML = win
    ? `${winText}<br>Tiempo ${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, '0')} &nbsp; Monedas ${p.coins} &nbsp; Bellotas ${p.acorns}/6`
    : '¡Uy! Pip se cansó. ¡Probemos otra vez!';
  $('again').textContent = win ? 'Seguir explorando' : 'Seguir desde la aldea';
  if (win) { S.flags.fin = true; sfx.win(); saveGame(); }
}
function startPlay() {
  if (S.mode !== 'title' && S.mode !== 'intro') return;
  Sound.init();
  $('title').classList.add('hidden'); $('hud').classList.remove('hidden'); $('pbtn').classList.remove('hidden');
  S.mode = 'play'; pressed.clear(); Sound.play(THEMES[S.screen.kind].song); updateHUD(); setObjective();
}
function restart() {
  if (S.mode !== 'win' && S.mode !== 'over') return;
  $('end').classList.add('hidden');
  if (S.mode === 'over') respawn(); else { S.mode = 'play'; Sound.play(THEMES[S.screen.kind].song); updateHUD(); setObjective(); }
}
function toggleMute() { $('mute').classList.toggle('off', Sound.toggle()); }
function setPause(on) {   // only from play; while paused tick() does nothing, so the world, the camera and the fight sounds stay put (the music goes on)
  if (on && S.mode === 'map') mapaCerrar();   // el mapa grande se cierra antes de la pausa
  if (on && (S.mode !== 'play' || S.fade || S.houseFade)) return;
  if (!on && S.mode !== 'pause') return;
  S.mode = on ? 'pause' : 'play';
  keys.clear(); pressed.clear(); tj.x = tj.z = 0; tj.b = false; input.mx = input.mz = 0; input.block = false;   // nothing stays held across the pause
  if (document.activeElement instanceof HTMLButtonElement) document.activeElement.blur();
  if (on) $('pausems').textContent = 'Región ' + S.region.id + ': armada en ' + regionMs.toFixed(0) + ' ms';
  $('ctrlbox').classList.add('hidden');
  $('pausebox').classList.toggle('hidden', !on);
  $('pbtn').classList.toggle('hidden', on);
}
function quitToMenu() {   // pause -> title: the game is saved first, so the title offers Continuar
  if (S.mode !== 'pause') return;
  S.mode = 'play'; saveGame();
  $('ctrlbox').classList.add('hidden'); $('pausebox').classList.add('hidden'); $('pbtn').classList.add('hidden'); $('hud').classList.add('hidden'); $('title').classList.remove('hidden');
  newGame(); showTitle();
}

