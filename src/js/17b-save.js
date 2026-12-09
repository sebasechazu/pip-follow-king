// ============================================================
//  SAVE GAME: one localStorage key with a version number; anything unreadable is ignored
// ============================================================
const SAVE_KEY = 'pip-hollow-king.save', SAVE_V = 2;
const tileId = (scr, x, z) => scr.id + ':' + Math.floor(x - scr.ox) + ',' + Math.floor(z - scr.oz);   // stable id: screen + tile
const homeScreen = () => S.screens.find(s => s.map.some(r => r.includes('P')));

function readSave() {   // null when there is nothing usable: missing, corrupt, another version or wrong types
  try {
    const d = JSON.parse(localStorage.getItem(SAVE_KEY));
    if (!d || d.v !== SAVE_V || !d.flags || typeof d.flags !== 'object' || !d.screen || typeof d.screen.id !== 'string') return null;
    for (const k of ['hp', 'maxHp', 'coins', 'acorns', 'lvl', 'time']) if (typeof d[k] !== 'number' || !isFinite(d[k])) return null;
    return typeof d.hasKey === 'boolean' ? d : null;
  } catch (e) { return null; }
}
function clearSave() { try { localStorage.removeItem(SAVE_KEY); } catch (e) { /* no storage: nothing to clear */ } }
function hasSave() { return !!readSave(); }

function snapshot() {
  const p = S.p, scr = S.screen;
  return { v: SAVE_V, flags: { ...S.flags }, hp: p.hp, maxHp: p.maxHp, coins: p.coins, acorns: p.acorns, hasKey: p.hasKey, lvl: p.lvl, time: S.time,
    screen: { id: scr.id, tx: Math.floor(p.x - scr.ox), tz: Math.floor(p.z - scr.oz) },
    taken: [...S.taken], dead: [...S.dead], owned: [...p.owned], wear: { ...p.wear },                                                          // permanent items already picked up
    chests: S.screens.flatMap(s => s.chests.filter(c => c.open).map(c => tileId(s, c.x, c.z))),
    doors: S.screens.filter(s => s.doors.some(d => d.open)).map(s => s.id),
    seal: S.screens.some(s => s.seal && s.seal.open),
    gates: S.screens.filter(s => s.solved).map(s => s.id) };
}
function saveGame() {   // every milestone calls this; without storage, or once the king is dead, it does nothing
  if (!S || S.mode === 'title' || S.flags.bossDead) return;
  try { localStorage.setItem(SAVE_KEY, JSON.stringify(snapshot())); } catch (e) { /* storage missing or full: the game goes on without saving */ }
}

function solvePuzzle(scr) {   // a solved puzzle comes back solved: blocks on the plates, plates green, gate open
  const free = scr.switches.filter(w => !scr.blocks.some(b => Math.floor(b.x) === w.gx && Math.floor(b.z) === w.gz));
  for (const b of scr.blocks) {
    const w = free.shift(); if (!w) break;
    S.solid[Math.floor(b.z) * GW + Math.floor(b.x)] = 0;
    b.x = b.ax = w.x; b.z = b.az = w.z; b.at = 0; S.solid[w.gz * GW + w.gx] = 1;
  }
  for (const w of scr.switches) { w.pressed = true; w.mesh.material.color.set(0x4cd964); w.mesh.position.y = 0.02; }
  for (const g of scr.gates) { g.open = true; S.solid[g.gi] = 0; }
  scr.solved = true;
}
function nearestFree(scr, x, z) {   // closest tile of the screen where Pip fits, so a save never drops him inside a solid
  let best = [S.start.x, S.start.z], bd = Infinity;
  for (let tz = 0; tz < SH; tz++) for (let tx = 0; tx < SW; tx++) {
    const cx = scr.ox + tx + 0.5, cz = scr.oz + tz + 0.5;
    if (!freeAt(cx, cz, S.p.r)) continue;
    const d = (cx - x) ** 2 + (cz - z) ** 2; if (d < bd) { bd = d; best = [cx, cz]; }
  }
  return best;
}
function applySave(d, home) {   // put a save into the freshly built world; home = back to the village with full life (after dying)
  const p = S.p, ids = (a) => new Set(Array.isArray(a) ? a.filter(x => typeof x === 'string') : []);
  for (const k in d.flags) if (typeof d.flags[k] === 'boolean' && k !== 'bossDead') S.flags[k] = d.flags[k];
  p.maxHp = clamp(Math.round(d.maxHp), 2, 40); p.hp = clamp(Math.round(d.hp), 1, p.maxHp);
  p.coins = clamp(Math.round(d.coins), 0, 99999); p.acorns = clamp(Math.round(d.acorns), 0, 99);
  p.lvl = d.lvl >= 2 ? 2 : 1; if (p.lvl > 1) p.blade.color.set(0x9fe8ff);
  p.hasKey = d.hasKey; S.time = Math.max(0, d.time);
  p.owned = [...ids(d.owned)].filter(id => { const it = shopItem(id); return it && !it.free; });   // old saves and junk: nothing bought
  for (const c of SHOP) { const w = d.wear && d.wear[c.key]; p.wear[c.key] = c.items.some(i => i.id === w && (i.free || p.owned.includes(w))) ? w : c.items[0].id; }   // worn = the original
  applyOutfit();
  S.taken = [...ids(d.taken)];   // stays an array: picking up a permanent item pushes to it
  const spawnIds = new Set(S.screens.flatMap(s => s.spawns.map(sp => sp.id)));
  S.dead = [...ids(d.dead)].filter(id => spawnIds.has(id));   // old saves without the field, or junk in it: everybody alive
  for (const s of S.screens) if (s.populated) depopulate(s);   // newGame already filled the screens around the village; enterScreen fills them again without the dead
  const chests = ids(d.chests), doors = ids(d.doors), gates = ids(d.gates);
  for (const s of S.screens) {
    s.items = s.items.filter(it => { if (!it.perm || !S.taken.includes(tileId(s, it.x, it.z))) return true; s.group.remove(it.mesh); return false; });
    for (const c of s.chests) if (chests.has(tileId(s, c.x, c.z))) c.open = true;
    for (const o of s.doors) if (doors.has(s.id)) { o.open = true; S.solid[o.gi] = 0; }
    if (d.seal === true && s.seal) { s.seal.open = true; S.solid[s.seal.gi] = 0; }
    if (gates.has(s.id)) solvePuzzle(s);
    else if (s.clear) checkSwitches(s);   // a save with the room already cleared still opens the gate
  }
  const scr = home ? homeScreen() : S.screens.find(s => s.id === d.screen.id) || homeScreen();
  enterScreen(scr, true);
  let x = home ? S.start.x : scr.ox + clamp(Math.floor(d.screen.tx) || 0, 0, SW - 1) + 0.5, z = home ? S.start.z : scr.oz + clamp(Math.floor(d.screen.tz) || 0, 0, SH - 1) + 0.5;
  if (!freeAt(x, z, p.r)) [x, z] = nearestFree(scr, x, z);
  p.x = x; p.z = z; p.kx = p.kz = 0;
  if (home) p.hp = p.maxHp;
}

function continueGame() {   // title, with a save: start where it was saved
  if (S.mode !== 'title') return;
  const d = readSave();
  if (d) applySave(d);
  startPlay(); saveGame();
}
function titleStart() { if (S.mode === 'title' && !hasSave()) startPlay(); }   // any key or tap only starts when nothing is saved
function respawn() {   // after dying: the village, full life, everything else kept
  const d = snapshot();
  newGame(); applySave(d, true); startPlay(); saveGame();
}
