// ============================================================
//  UI, INPUT, MAIN LOOP
// ============================================================
const promptEl = $('prompt'), toastEl = $('toast');
const heartSVG = (v) => `<svg viewBox="0 0 24 24"><defs><linearGradient id="hg${v}" x1="0" x2="1" y1="0" y2="0"><stop offset="50%" stop-color="${v ? '#ff3b5c' : '#4a4f66'}"/><stop offset="50%" stop-color="${v === 2 ? '#ff3b5c' : '#4a4f66'}"/></linearGradient></defs><path fill="url(#hg${v})" stroke="#1b2033" stroke-width="1.6" d="M12 21s-7.5-4.6-10-9.3C.3 8.3 2 4.5 5.6 4.5c2 0 3.4 1 4.4 2.4h4c1-1.4 2.4-2.4 4.4-2.4 3.6 0 5.3 3.8 3.6 7.2C19.5 16.4 12 21 12 21z"/></svg>`;
function updateHUD() {
  const p = S.p, key = [p.hp, p.maxHp, p.coins, p.acorns, p.hasKey, p.lvl].join();
  if (key === hudKey) return;
  hudKey = key;
  let h = ''; for (let i = 0; i < p.maxHp / 2; i++) h += heartSVG(clamp(p.hp - i * 2, 0, 2));
  $('hearts').innerHTML = h; $('coins').textContent = p.coins; $('acorns').textContent = p.acorns;
  $('keypill').classList.toggle('off', !p.hasKey); $('swpill').classList.toggle('off', p.lvl < 2);
}
function toast(msg, dur = 2.6) { toastEl.textContent = msg; toastEl.classList.add('on'); S.toastT = dur; }
function objective() {
  const f = S.flags;
  if (f.bossDead) return '';
  if (!f.quest) return 'Habla con la Anciana Marla';
  if (f.door) return 'Derrota al Rey Gloomcrown';
  if (S.p.hasKey) return 'Abre la puerta del Hollow';
  if (f.entered) return 'Encuentra la llave pequeña';
  return 'Entra al Viejo Hollow (al oeste del bosque y luego al norte)';
}
function setObjective() { $('obj').textContent = objective(); }
function showEnd(win) {
  const p = S.p, secs = Math.round(S.time);
  S.mode = win ? 'win' : 'over';
  $('end').classList.remove('hidden'); $('end').classList.toggle('lose', !win);
  $('endtitle').textContent = win ? '¡Victoria!' : 'Fin del juego';
  $('endtext').innerHTML = win
    ? `El Rey Gloomcrown fue derrotado y el Bosque de Elderwood está a salvo.<br>Tiempo ${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, '0')} &nbsp; Monedas ${p.coins} &nbsp; Bellotas ${p.acorns}/6`
    : 'Pip cayó en batalla... pero todo héroe merece otra oportunidad.';
  $('again').textContent = win ? 'Jugar de nuevo' : 'Seguir desde la aldea';
  if (win) { sfx.win(); clearSave(); }
}
function startPlay() {
  if (S.mode !== 'title') return;
  Sound.init();
  $('title').classList.add('hidden'); $('hud').classList.remove('hidden');
  S.mode = 'play'; pressed.clear(); Sound.play(THEMES[S.screen.kind].song); setObjective();
}
function restart() {
  if (S.mode !== 'win' && S.mode !== 'over') return;
  $('end').classList.add('hidden');
  if (S.mode === 'over') respawn(); else { newGame(); startPlay(); }   // dying keeps the progress; winning starts over
}
function toggleMute() { $('mute').classList.toggle('off', Sound.toggle()); }

