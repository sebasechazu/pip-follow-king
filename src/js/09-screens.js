// ---- screens ----
// The camera follows Pip and can see into any neighbouring cell, so the eight around him stay visible (the chunks out of view are culled,
// also by the shadow pass, so shadows never switch on or off when Pip crosses into another screen).
// Enemies belong to their own screen: they are built when it becomes a neighbour (idle until it is the current one) and dropped when it stops being one.
const near = (a, b) => !!b && Math.abs(a.sx - b.sx) <= 1 && Math.abs(a.sz - b.sz) <= 1;
const LOOKS = Object.fromEntries(Object.entries(THEMES).map(([k, t]) => [k, { sky: new THREE.Color(t.sky), gnd: new THREE.Color(t.gnd), hi: t.hi, sun: new THREE.Color(t.sun), si: t.si, bg: new THREE.Color(t.bg) }]));
const LOOK_T = 0.6;   // seconds of light/background cross-fade between zones
function populate(s) {   // comes into view: fresh enemies, and the king if he is still alive
  s.populated = true;
  for (const sp of s.spawns) {
    sp.left = 0; sp.killed = false;
    if (S.dead.includes(sp.id)) continue;   // killed ones never come back
    const e = makeEnemy(s, sp.type, sp.x, sp.z, false, sp);
    if (S.pacified.includes(sp.id)) pacifyEnemy(e, true);
    s.enemies.push(e);
  }
  if (bossAlive(s)) s.boss = BOSSES[s.bossKind].make(s);
}
function depopulate(s) {   // left behind: everything comes back fresh the next time it is in view
  s.populated = false;
  for (const e of s.enemies) freeEnemy(e);
  s.enemies.length = 0;
  if (s.boss) { s.group.remove(s.boss.root); for (const m of s.boss.mats) m.dispose(); world.remove(s.boss.mark); s.boss.mark.material.dispose(); s.boss = null; }
}
function showOnly(cur) {   // only the current zone: from outside the dungeon is a hillside, from inside there is no forest
  const z = zoneOf(cur);
  for (const s of S.screens) {
    const vis = s === cur || (near(s, cur) && zoneOf(s) === z);
    s.group.visible = vis;
    if (vis && !s.populated) populate(s);
    if (!vis && s.populated) depopulate(s);
  }
  S.scenery.in.visible = z === 1; S.scenery.out.visible = z === 0;
}
function setLook(scr, instant) {   // light and background glide from what is on screen now to the theme of the new screen
  const to = LOOKS[bossAlive(scr) ? 'boss' : scr.kind];
  S.look = instant ? { from: to, to, k: 1 } : { from: { sky: hemi.color.clone(), gnd: hemi.groundColor.clone(), hi: hemi.intensity, sun: sun.color.clone(), si: sun.intensity, bg: scene.background.clone() }, to, k: 0 };
  applyLook(0);
}
function applyLook(dt) {
  const L = S.look; if (!L) return;
  L.k = Math.min(1, L.k + dt / LOOK_T);
  const e = L.k * L.k * (3 - 2 * L.k), a = L.from, b = L.to;
  hemi.color.copy(a.sky).lerp(b.sky, e); hemi.groundColor.copy(a.gnd).lerp(b.gnd, e); hemi.intensity = lerp(a.hi, b.hi, e);
  sun.color.copy(a.sun).lerp(b.sun, e); sun.intensity = lerp(a.si, b.si, e);
  ground.material.color.copy(a.bg).lerp(b.bg, e); scene.background.copy(a.bg).lerp(b.bg, e);
}
function enterScreen(scr, instant) {
  const old = S.screen;
  S.screen = scr;
  S.toque = false;   // el aviso de un portal no se repite al cambiar de pantalla
  if (!S.visited.includes(scr.id)) S.visited.push(scr.id);   // las pantallas visitadas (el minimapa)
  if (old) {   // the living stay where they were; the dead stay dead while the screen is still a neighbour
    for (const e of old.enemies) if (!e.dead && e.peace === 'eat') pacifyEnemy(e, false);
    old.enemies = old.enemies.filter(e => { if (!e.dead) return true; freeEnemy(e); return false; });
    old.items = old.items.filter(it => { if (!it.perm) old.group.remove(it.mesh); return it.perm; });
  }
  for (const q of S.proj) world.remove(q.mesh);
  S.proj.length = 0;
  if (!instant) S.grace = 0.6;   // a moment before anything in the new screen can hurt
  setLook(scr, instant);
  Sound.play(THEMES[bossAlive(scr) ? 'boss' : scr.kind].song);
  if (scr.entered) S.flags.entered = true;
  if (scr.selvaEntry) S.flags.selva = true;
  if (scr.timedPlates.length && !scr.solved) {
    const nearGate = scr.gates.some(g => hyp(S.p.x - g.x, S.p.z - g.z) < 1.5);
    scr.gateTimer = nearGate ? Math.max(scr.gateTimer, 1.8) : 0; setTimedGate(scr, nearGate);
    if (instant) for (const g of scr.gates) { g.sink = nearGate ? 1 : 0; g.mesh.visible = !nearGate; g.mesh.position.y = nearGate ? -1.25 : 0; }
  }
  if (instant) S.cam.snap = true;   // a teleport (tp, continue, respawn) moves the camera with Pip; walking across an edge glides
  showOnly(scr);
  S.solids = S.screens.filter(s => s.group.visible).flatMap(s => [...s.npcs, ...s.chests, ...s.signs, ...s.blocks, ...s.props]);   // what is in view collides, border or no border
  $('bossbar').classList.toggle('hidden', !scr.boss);
  if (scr.boss) $('bossname').textContent = scr.boss.name;   // the name comes from the boss, not from the page
  if (scr.boss && !scr.boss.roared) { scr.boss.roared = true; sfx.roar(); }
  setObjective();
  saveGame();   // changing screen is a milestone; ignored at the title and while a save is being applied
}
