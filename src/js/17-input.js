// ---- keyboard ----
const keys = new Set(), pressed = new Set(), input = { mx: 0, mz: 0, block: false }, tj = { x: 0, z: 0, b: false };
const KEYMAP = { KeyJ: 'attack', Space: 'attack', KeyK: 'block', ShiftLeft: 'block', ShiftRight: 'block', KeyE: 'interact', Enter: 'interact', KeyL: 'interact', KeyI: 'dash', KeyQ: 'swap' };
const GAME_KEYS = new Set(['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space', 'Enter', 'KeyJ', 'KeyK', 'KeyL', 'KeyE', 'KeyI', 'KeyQ']);
addEventListener('keydown', (e) => {
  const dlgChoice = S.mode === 'dialog' && !!S.dlg?.choose;
  const menu = S.mode === 'title' || S.mode === 'win' || S.mode === 'over' || S.mode === 'shop' || dlgChoice;   // in menus and dialog options a focused button handles Enter and Space itself
  const btn = menu && document.activeElement instanceof HTMLButtonElement;   // a focused button handles Enter and Space itself
  if (GAME_KEYS.has(e.code) && !(btn && (e.code === 'Enter' || e.code === 'Space'))) e.preventDefault();
  if (e.repeat) return;
  if (dlgChoice && (e.code === 'ArrowLeft' || e.code === 'ArrowRight' || e.code === 'KeyA' || e.code === 'KeyD')) {
    const bs = [...$('dlgopts').querySelectorAll('button:not(:disabled)')];
    if (bs.length > 1) { const i = bs.indexOf(document.activeElement); bs[(i + (e.code === 'ArrowLeft' || e.code === 'KeyA' ? bs.length - 1 : 1)) % bs.length].focus(); }
    return;
  }
  keys.add(e.code);
  const a = KEYMAP[e.code]; if (a && a !== 'block' && !btn && S.mode !== 'title') pressed.add(a);   // the key that starts the game is not an attack
  if (e.code === 'KeyM') mapaAlternar();   // el mapa grande: M ya no silencia
  if (e.code === 'KeyP' || e.code === 'Escape') { if (S.mode === 'play') setPause(true); else if (S.mode === 'pause') setPause(false); else if (S.mode === 'map') mapaCerrar(); else if (S.mode === 'shop') closeShop(); else if (S.mode === 'intro' && e.code === 'Escape') finishIntro(); return; }
  if (S.mode === 'title') { if (btn) return; if (e.code === 'Enter' && hasSave()) continueGame(); else titleStart(); }
  else if ((S.mode === 'win' || S.mode === 'over') && (e.code === 'Enter' || e.code === 'Space') && !btn) restart();
});
addEventListener('keyup', (e) => keys.delete(e.code));
addEventListener('blur', () => { keys.clear(); tj.b = false; });
function readInput() {   // 8 directions from keys, or from the stick snapped to 45 degree steps
  let x = (keys.has('KeyD') || keys.has('ArrowRight') ? 1 : 0) - (keys.has('KeyA') || keys.has('ArrowLeft') ? 1 : 0);
  let z = (keys.has('KeyS') || keys.has('ArrowDown') ? 1 : 0) - (keys.has('KeyW') || keys.has('ArrowUp') ? 1 : 0);
  if (!x && !z && (tj.x || tj.z)) { const a = Math.round(Math.atan2(tj.x, tj.z) / (Math.PI / 4)) * (Math.PI / 4); x = Math.sin(a); z = Math.cos(a); }
  if (x && z) { x *= Math.SQRT1_2; z *= Math.SQRT1_2; }
  input.mx = x; input.mz = z;
  input.block = keys.has('KeyK') || keys.has('ShiftLeft') || keys.has('ShiftRight') || tj.b;
}

// ---- touch: floating stick on the left, three buttons on the right ----
const stickZone = $('stickzone'), stick = $('stick'), knob = $('knob');
let stickId = null;
function stickMove(e) {
  const r = stick.getBoundingClientRect(), R = r.width / 2;
  let dx = e.clientX - (r.left + R), dy = e.clientY - (r.top + R);
  const d = hyp(dx, dy); if (d > R) { dx *= R / d; dy *= R / d; }
  knob.style.transform = `translate(${dx}px,${dy}px)`;
  tj.x = Math.abs(dx / R) > 0.3 ? dx / R : 0; tj.z = Math.abs(dy / R) > 0.3 ? dy / R : 0;
}
stickZone.addEventListener('pointerdown', (e) => {
  if (stickId !== null) return;
  stickId = e.pointerId; try { stickZone.setPointerCapture(e.pointerId); } catch (err) { /* synthetic pointer */ }
  const r = stickZone.getBoundingClientRect();
  stick.style.left = (e.clientX - r.left - stick.offsetWidth / 2) + 'px'; stick.style.top = (e.clientY - r.top - stick.offsetHeight / 2) + 'px'; stick.style.bottom = 'auto';
  stickMove(e); e.preventDefault();
});
stickZone.addEventListener('pointermove', (e) => { if (e.pointerId === stickId) stickMove(e); });
const stickEnd = (e) => {
  if (e.pointerId !== stickId) return;
  stickId = null; knob.style.transform = ''; tj.x = tj.z = 0; stick.style.left = ''; stick.style.top = ''; stick.style.bottom = '';
};
stickZone.addEventListener('pointerup', stickEnd); stickZone.addEventListener('pointercancel', stickEnd);
for (const [id, act] of [['bA', 'attack'], ['bB', 'block'], ['bC', 'interact'], ['bD', 'dash'], ['bW', 'swap']]) {
  const el = $(id);
  el.addEventListener('pointerdown', (e) => { if (MUESTRA_ON && act === 'swap') return; e.preventDefault(); el.classList.add('dn'); if (act === 'block') tj.b = true; else if (S.mode !== 'title') pressed.add(act); titleStart(); });
  const up = () => { el.classList.remove('dn'); if (act === 'block') tj.b = false; };
  el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up); el.addEventListener('pointerleave', up);
}

