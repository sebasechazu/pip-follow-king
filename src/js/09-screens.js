// ---- screens ----
function showOnly(cur, also) { for (const s of S.screens) s.group.visible = s === cur || s === also; }
function enterScreen(scr, instant) {
  const old = S.screen, c = S.cam;
  S.screen = scr;
  if (old) {   // clear the transient things of the screen we left; enemies come back on return
    for (const e of old.enemies) old.group.remove(e.root);
    old.enemies.length = 0;
    if (old.boss) { old.group.remove(old.boss.root); world.remove(old.boss.mark); old.boss.mark.material.dispose(); old.boss = null; }
    old.items = old.items.filter(it => { if (!it.perm) old.group.remove(it.mesh); return it.perm; });
  }
  for (const q of S.proj) world.remove(q.mesh);
  S.proj.length = 0;
  for (const sp of scr.spawns) scr.enemies.push(makeEnemy(scr, sp.type, sp.x, sp.z));
  if (scr.isBoss && !S.flags.bossDead) scr.boss = makeBoss(scr);
  S.solids = [...scr.npcs, ...scr.chests, ...scr.signs, ...scr.blocks];
  const t = THEMES[scr.isBoss ? 'boss' : scr.kind];
  hemi.color.set(t.sky); hemi.groundColor.set(t.gnd); hemi.intensity = t.hi;
  sun.color.set(t.sun); sun.intensity = t.si;
  ground.material.color.set(t.bg); scene.background.set(t.bg);
  Sound.play(t.song);
  if (scr.entered) S.flags.entered = true;
  $('bossbar').classList.toggle('hidden', !scr.boss);
  if (scr.boss) $('bossfill').style.width = '100%';
  if (instant) { c.fx = c.tx = scr.ox + SW / 2; c.fz = c.tz = scr.oz + SH / 2; c.t = 1; c.axis = null; showOnly(scr, null); }
  else { c.fx = camX(); c.fz = camZ(); c.tx = scr.ox + SW / 2; c.tz = scr.oz + SH / 2; c.t = 0; showOnly(scr, old); }
  setObjective();
  saveGame();   // changing screen is a milestone; ignored at the title and while a save is being applied
}
const camK = () => { const t = S.cam.t; return t * t * (3 - 2 * t); };
const camX = () => lerp(S.cam.fx, S.cam.tx, camK());
const camZ = () => lerp(S.cam.fz, S.cam.tz, camK());

