// ============================================================
//  SAVE GAME: one localStorage key with a version number; anything unreadable is ignored
// ============================================================
const SAVE_KEY = 'pip-hollow-king.save', SAVE_V = 3, BAK_KEY = 'pip-hollow-king.save.bak';
const tileId = (scr, x, z) => scr.id + ':' + Math.floor(x - scr.ox) + ',' + Math.floor(z - scr.oz);   // stable id: screen + tile
const homeScreen = () => S.screens.find(s => s.map.some(r => r.includes('P')));
const regionOf = (sid) => (SCREENS.find(s => s.id === sid) || { region: 'centro' }).region;   // the region a screen belongs to
const strList = (a) => Array.isArray(a) ? a.filter(x => typeof x === 'string') : [];   // a list from the save: only the strings survive
let bakDone = false;   // the copy of the original save is written once

function rawSave() {   // the save in the device, parsed; null if there is none or it is broken
  try { const raw = localStorage.getItem(SAVE_KEY); if (!raw) return null; const d = JSON.parse(raw); return (d && typeof d === 'object') ? { raw, d } : null; } catch (e) { return null; }
}
function okSave(d, v) {   // the shape every save has to have
  if (!d || d.v !== v || !d.flags || typeof d.flags !== 'object' || !d.screen || typeof d.screen.id !== 'string') return false;
  for (const k of ['hp', 'maxHp', 'coins', 'acorns', 'lvl', 'time']) if (typeof d[k] !== 'number' || !isFinite(d[k])) return false;
  return typeof d.hasKey === 'boolean';
}
function emptyRegion() {   // the state of a region with nothing done (without bushes: if the save doesn't bring them, the bushes are not touched)
  return { chests: [], doors: [], gates: [], seal: false, blocks: {}, items: [], pacified: [], dead: [], ofrenda: false };
}
function cleanRegion(st) {   // the state of a region from the save, with the junk left out
  if (!st || typeof st !== 'object') return {};
  const out = {};
  for (const k of ['chests', 'doors', 'gates', 'bushes', 'pacified', 'dead']) if (Array.isArray(st[k])) out[k] = st[k].filter(x => typeof x === 'string');
  if (typeof st.seal === 'boolean') out.seal = st.seal;
  if (typeof st.ofrenda === 'boolean') out.ofrenda = st.ofrenda;
  if (typeof st.bushCut === 'number' && isFinite(st.bushCut)) out.bushCut = Math.max(0, Math.round(st.bushCut));
  if (st.blocks && typeof st.blocks === 'object') out.blocks = st.blocks;
  if (Array.isArray(st.items)) out.items = st.items.filter(it => Array.isArray(it) && it.length === 4);
  return out;
}
function backupSave(raw) {   // the original save, before migrating it
  if (bakDone) return; bakDone = true;
  try { localStorage.setItem(BAK_KEY, raw); } catch (e) { /* no storage: nothing to copy */ }
}
function migrateV2(d) {   // v2 -> v3: the state of each region, the visited screens and the flags of the bosses
  const out = { v: SAVE_V, flags: { ...d.flags }, hp: d.hp, maxHp: d.maxHp, coins: d.coins, acorns: d.acorns, hasKey: d.hasKey, lvl: d.lvl, time: d.time,
    screen: { id: d.screen.id, tx: typeof d.screen.tx === 'number' ? d.screen.tx : 0, tz: typeof d.screen.tz === 'number' ? d.screen.tz : 0 },
    taken: strList(d.taken), dead: strList(d.dead), owned: strList(d.owned), wear: (d.wear && typeof d.wear === 'object') ? d.wear : {},
    visited: strList(d.visited), regions: {} };
  delete out.flags.bossDead;   // in the v2 the king ended the game: that flag was never saved
  const byReg = {};
  for (const r of Object.values(REGIONS)) byReg[r.id] = emptyRegion();
  if (d.regions && typeof d.regions === 'object') {   // v2 with regions: the state of each one is kept
    for (const id in d.regions) if (byReg[id]) byReg[id] = { ...byReg[id], ...cleanRegion(d.regions[id]) };
  } else {   // v2 old: the chests, doors and gates go to the region of their screen, and the seal to the center
    for (const id of strList(d.chests)) byReg[regionOf(id.split(':')[0])].chests.push(id);
    for (const id of strList(d.doors)) byReg[regionOf(id)].doors.push(id);
    for (const id of strList(d.gates)) byReg[regionOf(id)].gates.push(id);
    byReg.centro.seal = d.seal === true;
  }
  for (const id in byReg) byReg[id].dead = out.dead.filter(x => regionOf(x.split(':')[0]) === id);   // the enemies killed in each region
  out.regions = byReg;
  return out;
}
function asV3(d) {   // the save in the current format; a v2 one is migrated
  if (!d) return null;
  if (d.v === 2) { if (!okSave(d, 2)) return null; const m = migrateV2(d); return okSave(m, 3) ? m : null; }
  return okSave(d, 3) ? d : null;
}
function readSave() {   // null when there is nothing usable: missing, corrupt, another version or wrong types
  const r = rawSave(); if (!r) return null;
  if (r.d.v === 2 && okSave(r.d, 2)) backupSave(r.raw);   // the original is copied before migrating
  return asV3(r.d);
}
function clearSave() { try { localStorage.removeItem(SAVE_KEY); } catch (e) { /* no storage: nothing to clear */ } }
function hasSave() { return !!readSave(); }

function prevSave() { const r = rawSave(); return r ? asV3(r.d) : null; }   // the save that is in the device right now
function snapshot() {
  const p = S.p, scr = S.screen; if (!scr || !S.region) return null;
  const st = regionState(), prev = prevSave();
  const regions = {};   // the state of every region goes in the save
  if (prev && prev.regions) for (const id in prev.regions) regions[id] = prev.regions[id];   // the save starts from the previous one
  for (const id in S.regionState) regions[id] = S.regionState[id];   // the regions that were left in this session
  regions[S.region.id] = st;   // only the current region is written again
  for (const id of Object.keys(REGIONS)) {
    regions[id] = { ...(regions[id] || emptyRegion()),
      pacified: S.pacified.filter(x => regionOf(x.split(':')[0]) === id),
      dead: S.dead.filter(x => regionOf(x.split(':')[0]) === id),
      ofrenda: !!S.ofrenda[id],
      bushCut: Math.max(S.bushCut[id] || 0, regions[id]?.bushCut || 0) };
  }
  return { v: SAVE_V, flags: { ...S.flags }, hp: p.hp, maxHp: p.maxHp, coins: p.coins, acorns: p.acorns, pienso: p.pienso, weapon: p.weapon, hasKey: p.hasKey, lvl: p.lvl, time: S.time,
    screen: { id: scr.id, tx: Math.floor(p.x - scr.ox), tz: Math.floor(p.z - scr.oz) },
    taken: [...S.taken], dead: [...S.dead], pacified: [...S.pacified], owned: [...p.owned], wear: { ...p.wear },
    visited: [...S.visited],                       // the screens already visited (the minimap)
    regions };
}
function saveGame() {   // every milestone calls this; without storage it does nothing
  if (!S || S.mode === 'title') return;
  const d = snapshot(); if (!d) return;
  try { localStorage.setItem(SAVE_KEY, JSON.stringify(d)); } catch (e) { /* storage missing or full: the game goes on without saving */ }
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
function applyRegionState(st) {   // aplica a la región armada lo que se conservó de ella: cofres, puertas, sello, rejas, bloques, arbustos e ítems ya recogidos
  const chests = new Set(st.chests || []), doors = new Set(st.doors || []), gates = new Set(st.gates || []);
  const bushes = (st.bushes && (typeof st.bushCut === 'number' || st.bushes.length > 0)) ? new Set(st.bushes) : null;
  for (const s of S.screens) {
    s.items = s.items.filter(it => { if (!it.perm || !S.taken.includes(tileId(s, it.x, it.z))) return true; s.group.remove(it.mesh); return false; });
    for (const c of s.chests) if (chests.has(tileId(s, c.x, c.z))) c.open = true;
    for (const o of s.doors) if (doors.has(s.id)) { o.open = true; S.solid[o.gi] = 0; }
    if (s.portal) setPortal(s, s.region !== 'centro' || (s.portal.region === 'selva' ? (st.seal === true || !!S.flags.quest || !!S.flags.bossDead) : !!S.flags.bossDead));   // norte: sello/Marla; los otros tres se abren al vencer o calmar al Rey; en regiones exteriores siempre abierto para volver
    if (s.clueMesh && S.flags[s.clueMesh.userData.flag || 'panuelo']) { s.group.remove(s.clueMesh); s.clueMesh = null; }
    if (s.fountain) syncFountain(s);
    if (gates.has(s.id)) solvePuzzle(s);
    else {
      if (s.clear) checkSwitches(s);   // a save with the room already cleared still opens the gate
      const bl = st.blocks && st.blocks[s.id];
      if (bl) bl.forEach(([x, z], i) => { const b = s.blocks[i]; if (!b) return; S.solid[Math.floor(b.z) * GW + Math.floor(b.x)] = 0; b.x = b.ax = x; b.z = b.az = z; b.at = 0; S.solid[Math.floor(z) * GW + Math.floor(x)] = 1; });
    }
    if (bushes) for (const [gi, b] of [...s.bushes]) if (!bushes.has(tileId(s, b.x, b.z))) { s.bushes.delete(gi); s.group.remove(b.mesh); S.solid[gi] = 0; }   // los arbustos cortados no vuelven
    for (const [sid, kind, x, z] of (st.items || [])) if (sid === s.id) addItem(s, kind, x, z);   // las monedas y corazones sueltos vuelven donde estaban
  }
}

function applySave(d, home) {   // put a save into the freshly built world; home = back to the village with full life (after dying)
  const p = S.p, ids = (a) => new Set(strList(a)), known = new Set(SCREENS.map(x => x.id));
  for (const k in d.flags) if (typeof d.flags[k] === 'boolean') S.flags[k] = d.flags[k];   // the flags of the bosses included
  p.maxHp = clamp(Math.round(d.maxHp), 2, 40); p.hp = clamp(Math.round(d.hp), 1, p.maxHp);
  p.coins = clamp(Math.round(d.coins), 0, 99999); p.acorns = clamp(Math.round(d.acorns), 0, 99);
  p.pienso = (typeof d.pienso === 'number' && isFinite(d.pienso)) ? clamp(Math.round(d.pienso), 0, PIENSO_MAX) : 0;
  p.lvl = clamp(Math.round(d.lvl), 1, 3); applyBlade();
  setWeapon(d.weapon === 'club' && S.flags.garrote ? 'club' : 'sword');
  p.hasKey = d.hasKey; S.time = Math.max(0, d.time);
  p.owned = [...ids(d.owned)].filter(id => { const it = shopItem(id); return it && !it.free; });   // old saves and junk: nothing bought
  if (S.flags.pacifico && S.flags.bossDead && !Object.values(GUARDIAN_REGIONS).some(g => S.flags[g.pacFlag])) grantPacifico('norte');
  for (const c of SHOP) { const w = d.wear && d.wear[c.key]; p.wear[c.key] = c.items.some(i => i.id === w && (i.free || p.owned.includes(w))) ? w : c.items[0].id; }   // worn = the original
  applyOutfit();
  S.taken = [...ids(d.taken)];   // stays an array: picking up a permanent item pushes to it
  S.dead = [...ids(d.dead)].filter(id => known.has(id.split(':')[0]));   // old saves without the field, or junk in it: everybody alive
  const regPac = d.regions && typeof d.regions === 'object' ? Object.values(d.regions).flatMap(r => strList(r?.pacified)) : [];
  S.pacified = [...new Set([...strList(d.pacified), ...regPac])].filter(id => known.has(id.split(':')[0]) && !S.dead.includes(id));
  S.visited = [...ids(d.visited)].filter(id => known.has(id));   // the screens already visited
  if (!S.visited.length) { S.visited = [d.screen.id]; const hm = homeScreen(); if (hm && !S.visited.includes(hm.id)) S.visited.push(hm.id); }   // an old save with no visited list: the current screen and the village
  const def = home ? null : SCREENS.find(s => s.id === d.screen.id), rid = def ? def.region : 'centro';
  S.regionState = {};   // el estado viejo se descarta: abajo va el del guardado
  if (S.region.id !== rid) armRegion(rid);   // la partida puede estar en otra región: se arma esa y el resto queda para cuando se cruce
  const byReg = {};
  for (const r of Object.values(REGIONS)) byReg[r.id] = emptyRegion();   // sin bushes: si el guardado no los trae, no se tocan los arbustos
  if (d.regions && typeof d.regions === 'object') {   // guardado con regiones: cada una con su estado
    for (const id in d.regions) if (byReg[id]) byReg[id] = { ...byReg[id], ...cleanRegion(d.regions[id]) };
  }
  S.ofrenda = {};
  S.bushCut = {};
  for (const id in byReg) {
    if (byReg[id].ofrenda) S.ofrenda[id] = true;
    if (typeof byReg[id].bushCut === 'number') S.bushCut[id] = byReg[id].bushCut;
  }
  for (const r of Object.values(REGIONS)) if (r.id !== rid) S.regionState[r.id] = byReg[r.id];   // el estado de las regiones no armadas no se pierde
  for (const s of S.screens) if (s.populated) depopulate(s);   // newGame already filled the screens around the village; enterScreen fills them again without the dead
  applyRegionState(byReg[rid]);
  const scr = home ? homeScreen() : S.screens.find(s => s.id === d.screen.id) || homeScreen();
  enterScreen(scr, true);
  let x = home ? S.start.x : scr.ox + clamp(Math.floor(d.screen.tx) || 0, 0, SW - 1) + 0.5, z = home ? S.start.z : scr.oz + clamp(Math.floor(d.screen.tz) || 0, 0, SH - 1) + 0.5;
  if (!freeAt(x, z, p.r)) [x, z] = nearestFree(scr, x, z);
  p.x = x; p.z = z; p.kx = p.kz = 0;
  if (home) { p.hp = p.maxHp; p.dir = 0; p.root.rotation.y = 0; }
}

function continueGame() {   // title, with a save: start where it was saved
  if (S.mode !== 'title') return;
  const d = readSave();
  if (d) applySave(d);
  startPlay(); saveGame();
}
function titleStart() { if (S.mode === 'title' && !hasSave()) startIntro(); }   // any key or tap only starts when nothing is saved
function respawn() {   // after dying: the village, full life, everything else kept
  const d = snapshot();
  newGame(); applySave(d, true); startPlay(); saveGame();
}
