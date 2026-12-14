// ============================================================
//  WORLD 6/6: armado de cada pantalla y del decorado de alrededor
// ============================================================

function syncFountain(scr) {   // enciende o apaga las cuatro gemas de la fuente según los guardianes vencidos
  const list = scr ? [scr] : (S ? S.screens : []), enc = S ? gemasEncendidas() : [];
  for (const s of list) {
    const g = s.fountain && s.fountain.gems; if (!g) continue;
    for (const k of REGION_ORDER) {
      const m = g[k]; if (!m) continue;
      const on = enc.includes(k), col = on ? REGION_COLORS[k] : GEM_OFF;
      m.material.color.setHex(col); m.material.roughness = on ? 0.15 : 0.5;
      m.material.emissive.setHex(on ? col : 0x000000); m.material.emissiveIntensity = on ? 0.9 : 0;
      m.userData.on = on;
    }
  }
}

function addJungleTree(B, x, z, tall, rnd) {
  if (rnd() < 0.45) {
    palmera(B, x, z, tall ? 2.3 + rnd() * 0.55 : 1.75 + rnd() * 0.35, rnd);
  } else {
    const h = tall ? 2.1 + rnd() * 0.5 : 1.55 + rnd() * 0.3;
    arbolAncho(B, x, z, h, rnd);
    if (tall && rnd() < 0.35) liana(B, x + (rnd() - 0.5) * 0.36, h * 0.78, z + 0.28, 0.9 + rnd() * 0.3, rnd);
  }
}

function buildScreen(def, idx) {
  const scr = { ...def, idx, ox: def.sx * SW, oz: def.sz * SH, group: new THREE.Group(), spawns: [], npcs: [], items: [], interact: [], bushes: new Map(), blocks: [], switches: [], resets: [], timedPlates: [], levers: [], tideTiles: [], tideHigh: true, gateTimer: 0, gateBeep: 0, gateDur: def.gateTime || 4.0, gates: [], doors: [], chests: [], signs: [], torches: [], chimneys: [], houses: [], wells: [], props: [], animals: [], puffs: [], fountain: null, fountains: [], solved: false, portal: null, clueMesh: null, boss: null, enemies: [] };
  scr.group.position.set(scr.ox, 0, scr.oz);
  const B = new Builder(), HB = new Builder(), DB = new Builder(), rnd = rng(977 + idx * 131), rows = def.map, dun = isDungeon(def.kind), selva = def.kind === 'selva', desierto = def.kind === 'desierto', pir = def.kind === 'piramide', nieve = def.kind === 'nieve', cast = def.kind === 'castillo', costa = def.kind === 'costa', fort = def.kind === 'fortaleza';   // HB: houses (see-through material), DB: their doors (never cut)
  const tile = (x, z) => (x < 0 || z < 0 || x >= SW || z >= SH) ? '#' : rows[z][x];
  const pRow = def.portal ? def.map.findIndex(r => r.includes('O')) : -1, pCol = pRow >= 0 ? def.map[pRow].indexOf('O') : -1;   // la casilla del portal de esta pantalla (solo en las pantallas con portal)
  const nearPortal = (x, z) => pCol >= 0 && ((x === pCol && Math.abs(z - pRow) <= 3) || (z === pRow && Math.abs(x - pCol) <= 3));   // alrededor del portal no hay ni árboles ni arbustos
  const mCol = (!dun && def.sz === 4) ? [...rows[0]].findIndex(ch => !SOLID_CH.has(ch)) : -1;   // boca del templo en el acantilado norte
  const nearMouth = (x, z) => mCol >= 0 && z <= 2 && Math.abs(x - mCol) <= 2;
  const nearPirMouth = (x, z) => desierto && def.sx === 2 && x >= SW - 2 && Math.abs(z - 7) <= 2;
  const nearCastMouth = (x, z) => nieve && def.sx === 4 && x <= 1 && Math.abs(z - 7) <= 2;
  const nearFortMouth = (x, z) => costa && def.sz === 2 && z >= SH - 2 && Math.abs(x - 9.5) <= 2;
  const walk = (x, z) => !SOLID_CH.has(tile(x, z));
  const tufts = [], flowers = [], water = [], us = [];
  // Mazmorra: qué casillas del muro norte llevan estatua y cuáles enredaderas, según la semilla de la pantalla, para que las 12 salas no salgan calcadas
  const tx = def.torchX || TORCH_X, doorX = dun ? rows[1].indexOf('D') : -1, statues = new Set(), vinesN = new Set(), vinesW = new Set(), vinesE = new Set();
  if (dun) {
    const vr = rng(4200 + idx * 97), north = (x) => tile(x, 0) === '#' && walk(x, 1) && !tx.includes(x) && rows[1][x] !== 'D';
    const cand = [...Array(SW - 2)].map((_, i) => i + 1).filter(north);
    if (doorX >= 0) for (const s of [doorX - 2, doorX + 2]) if (north(s)) statues.add(s);   // los guardianes de la puerta, como siempre
    const free = cand.filter(x => !statues.has(x));
    for (let i = free.length - 1; i > 0; i--) { const j = (vr() * (i + 1)) | 0; [free[i], free[j]] = [free[j], free[i]]; }
    for (let i = 0, n = 1 + ((vr() * 2) | 0); i < n && i < free.length; i++) statues.add(free[i]);
    const vn = cand.filter(x => !statues.has(x));
    for (let i = 0; i < 3 && vn.length; i++) vinesN.add(vn.splice((vr() * vn.length) | 0, 1)[0]);
    for (const [set, xx] of [[vinesW, 1], [vinesE, SW - 2]]) {
      const zs = [...Array(SH - 4)].map((_, i) => i + 2).filter(z => tile(xx, z) === '#' && walk(xx, z));
      for (let i = 0; i < 2 && zs.length; i++) set.add(zs.splice((vr() * zs.length) | 0, 1)[0]);
    }
  }
  for (let z = 0; z < SH; z++) for (let x = 0; x < SW; x++) {
    const ch = rows[z][x], gx = scr.ox + x, gz = scr.oz + z, gi = gz * GW + gx, lx = x + 0.5, lz = z + 0.5, wx = gx + 0.5, wz = gz + 0.5;
    S.map[gi] = ch; S.solid[gi] = SOLID_CH.has(ch) && !(NPC_CH.has(ch) && !(ch === 'O' && def.portal)) ? 1 : 0;   // people walk around: they collide as entities, not as their start tile (pero O con portal sí es sólido)
    const put = (m) => { m.position.set(lx, 0, lz); scr.group.add(m); return m; };
    if (ENEMY_CH.has(ch)) scr.spawns.push({ id: tileId(scr, wx, wz), type: isNaN(+ch) ? ch : +ch, x: wx, z: wz, left: 0 });   // any character with an entry in the enemy table
    else switch (ch) {
      case 'P': S.start = { x: wx, z: wz }; break;
      case 'a': addItem(scr, 'acorn', wx, wz, true); break;
      case 'k': addItem(scr, 'key', wx, wz, true); break;
      case 'S': { put(plateBase()); const s = { gx, gz, x: wx, z: wz, pressed: false, mesh: put(mk(GEO.cyl, mat(0xe5484d), 0, 0.07, 0, 0.33, 0.12, 0.33)) }; s.mesh.castShadow = false; scr.switches.push(s); break; }
      case 'R': { put(plateBase()); const m = put(mk(GEO.cyl, mat(0x9c6ade), 0, 0.08, 0, 0.33, 0.14, 0.33)); m.castShadow = false; scr.resets.push({ gx, gz }); break; }
      case 'X': { put(plateBase()); const m = put(mk(GEO.cyl, mat(0xf2a03d), 0, 0.07, 0, 0.34, 0.12, 0.34)); m.castShadow = false; scr.timedPlates.push({ gx, gz, x: wx, z: wz, mesh: m }); break; }
      case '#':
        if (dun) {   // templo antiguo / pirámide: sillares en el perímetro, columnas talladas adentro, estatuas, relieves y enredaderas (sin enredaderas ni musgo en pirámide)
          const low = walk(x, z - 1), h = low ? 0.45 : z === 0 ? 2.0 : 1.5, border = x === 0 || z === 0 || x === SW - 1 || z === SH - 1;   // el muro norte es más alto
          if (!border) templePillar(B, lx, lz, low, rnd);
          else {
            const torch = z === 0 && !low && tx.includes(x) && walk(x, 1);
            if (statues.has(x)) templeStatue(B, lx, lz, h);
            else if (torch) templeBrazier(B, scr, lx, lz, h);
            else {
              templeWall(B, lx, lz, h, tile(x - 1, z) === '#' && tile(x + 1, z) === '#', rnd);
              if (!low && rnd() < 0.13) templeRuin(B, lx, lz, h, rnd);
              if (z === 0 && !low && walk(x, 1) && x % 3 === 1) templeRelief(B, lx, lz, (x % 2) === 1, 1.05);
            }
            if (!pir && !cast && !fort) {
              if (!low && vinesN.has(x)) templeVines(B, lx, h, lz + 0.54, true, rnd);
              if (!low && x === 0 && vinesW.has(z)) templeVines(B, 1.04, h, lz, false, rnd);
              if (!low && x === SW - 1 && vinesE.has(z)) templeVines(B, SW - 1.04, h, lz, false, rnd);
              if (rnd() < 0.4) B.add(GEO.lump, T_MOSS[(rnd() * 3) | 0], lx + (rnd() - 0.5) * 0.7, low ? h + 0.15 : 0.05, lz + (low ? 0.1 : 0.47), 0.17, 0.06, 0.1, rnd() * 3);
            } else if (pir && rnd() < 0.35) {
              B.add(GEO.lump, 0xd4ae6c, lx + (rnd() - 0.5) * 0.65, low ? h + 0.14 : 0.05, lz + (low ? 0.1 : 0.45), 0.2, 0.07, 0.14, rnd() * 3);
            } else if (cast && rnd() < 0.35) {
              B.add(GEO.lump, 0xdff4ff, lx + (rnd() - 0.5) * 0.65, low ? h + 0.14 : 0.05, lz + (low ? 0.1 : 0.45), 0.2, 0.07, 0.14, rnd() * 3);
            } else if (fort && rnd() < 0.35) {
              B.add(GEO.lump, 0x35bfa6, lx + (rnd() - 0.5) * 0.65, low ? h + 0.14 : 0.05, lz + (low ? 0.1 : 0.45), 0.2, 0.07, 0.14, rnd() * 3);
            }
            if (rnd() < 0.3) B.add(GEO.lump, tStone(rnd), lx + (rnd() - 0.5) * 0.6, low ? h + 0.16 : 0.06, lz + (low ? 0 : 0.46), 0.11, 0.08, 0.1, rnd() * 3);   // escombro chico
          }
        } else if (selva && def.sz === 4 && z === 0) { /* cliff */ }
        else if (!dun && !selva && !desierto && !nieve && !costa && def.sz === 4 && z === 0) { /* the cliff is one continuous wall per screen, built below */ }   // the north edge of the forest is the cliff the dungeon is buried in
        else if (nearPortal(x, z) || nearMouth(x, z) || nearPirMouth(x, z) || nearCastMouth(x, z) || nearFortMouth(x, z)) { /* despejado */ }
        else if (desierto) {
          if (def.sx === 2 && x === SW - 1) B.add(GEO.box, (z % 2 ? 0xd8b57a : 0xc9a468), lx, 0.9, lz, 0.98, 1.8, 0.98).add(GEO.box, 0xe0c48f, lx + 0.18, 1.9, lz, 0.64, 0.6, 0.98);
          else if (rnd() < 0.35) cactus(B, lx + (rnd() - 0.5) * 0.14, lz + (rnd() - 0.5) * 0.14, 1.3 + rnd() * 0.7, rnd);
          else rocaDesierto(B, lx + (rnd() - 0.5) * 0.14, lz + (rnd() - 0.5) * 0.14, rnd);
        }
        else if (nieve) {
          if (def.sx === 4 && x === 0) B.add(GEO.box, (z % 2 ? 0x9bb8d4 : 0x8aa8c4), lx, 0.95, lz, 0.98, 1.9, 0.98).add(GEO.box, 0xf2f7ff, lx - 0.14, 1.98, lz, 0.7, 0.24, 0.98);
          else if (rnd() < 0.65) pinoNevado(B, lx + (rnd() - 0.5) * 0.14, lz + (rnd() - 0.5) * 0.14, 1.8 + rnd() * 0.7);
          else rocaHielo(B, lx + (rnd() - 0.5) * 0.14, lz + (rnd() - 0.5) * 0.14, rnd);
        }
        else if (costa) {
          if (def.sz === 2 && z === SH - 1) B.add(GEO.box, (x % 2 ? 0x4f78a0 : 0x3f6488), lx, 0.9, lz, 0.98, 1.8, 0.98).add(GEO.box, 0x35bfa6, lx, 1.85, lz - 0.1, 0.88, 0.2, 0.75);
          else if (rnd() < 0.55) palmera(B, lx + (rnd() - 0.5) * 0.14, lz + (rnd() - 0.5) * 0.14, 1.8 + rnd() * 0.6, rnd);
          else addRock(B, lx + (rnd() - 0.5) * 0.14, lz + (rnd() - 0.5) * 0.14, rnd, true);
        }
        else if (selva) addJungleTree(B, lx + (rnd() - 0.5) * 0.14, lz + (rnd() - 0.5) * 0.14, !walk(x, z - 1), rnd);
        else addTree(B, lx + (rnd() - 0.5) * 0.14, lz + (rnd() - 0.5) * 0.14, !walk(x, z - 1), rnd);
        break;
      case '~': water.push([x, z]); break;
      case 'u': us.push([x, z]); break;
      case 't': if (desierto) cactus(B, lx + (rnd() - 0.5) * 0.18, lz + (rnd() - 0.5) * 0.18, 1.2 + rnd() * 0.65, rnd);
        else if (nieve) pinoNevado(B, lx + (rnd() - 0.5) * 0.18, lz + (rnd() - 0.5) * 0.18, 1.6 + rnd() * 0.5);
        else if (costa) palmera(B, lx + (rnd() - 0.5) * 0.18, lz + (rnd() - 0.5) * 0.18, 1.6 + rnd() * 0.45, rnd);
        else if (selva) addJungleTree(B, lx + (rnd() - 0.5) * 0.18, lz + (rnd() - 0.5) * 0.18, false, rnd);
        else addTree(B, lx + (rnd() - 0.5) * 0.2, lz + (rnd() - 0.5) * 0.2, false, rnd, 1.6 + rnd() * 0.4);
        break;
      case 'r': if (dun) B.add(GEO.lump, tStone(rnd), lx, 0.24, lz, 0.42, 0.3, 0.38, rnd() * 3).add(GEO.lump, tStone(rnd), lx + 0.24, 0.14, lz + 0.16, 0.2, 0.15, 0.2, rnd() * 3);   // roca de la misma piedra del templo
        else if (desierto) rocaDesierto(B, lx, lz, rnd);
        else if (nieve) rocaHielo(B, lx, lz, rnd);
        else addRock(B, lx, lz, rnd, true);
        break;
      case 'h': {
        if (tile(x - 1, z) !== 'h' && tile(x, z - 1) !== 'h') {
          let w = 1, d = 1; while (tile(x + w, z) === 'h') w++; while (tile(x, z + d) === 'h') d++;
          const hs = addHouse(HB, DB, x, z, w, d, rnd, def.face);
          scr.chimneys.push({ ...hs, t: rnd() * 0.6 });
          scr.houses.push({ ...hs.box, x0: scr.ox + hs.box.x0, x1: scr.ox + hs.box.x1, z0: scr.oz + hs.box.z0, z1: scr.oz + hs.box.z1, fx: hs.fx, fz: hs.fz });
        }
        break;
      }
      case 'H': {
        if (tile(x - 1, z) !== 'H' && tile(x, z - 1) !== 'H') {
          let w = 1, d = 1; while (tile(x + w, z) === 'H') w++; while (tile(x, z + d) === 'H') d++;
          const hs = addHouse(HB, DB, x, z, w, d, rnd, null, true);
          scr.chimneys.push({ ...hs, t: 0.2 });
          scr.houses.push({ ...hs.box, x0: scr.ox + hs.box.x0, x1: scr.ox + hs.box.x1, z0: scr.oz + hs.box.z0, z1: scr.oz + hs.box.z1, fx: hs.fx, fz: hs.fz });
          scr.interact.push({ kind: 'houseDoor', x: scr.ox + hs.door.x, z: scr.oz + hs.door.z, label: 'Entrar' });
        }
        break;
      }
      case 'f': addFence(B, x, z, tile); break;
      case 'b': { if (nearPortal(x, z)) break; const m = put(new THREE.Mesh(BUSH_GEOS[(rnd() * BUSH_GEOS.length) | 0], MAT.static)); m.rotation.y = (rnd() - 0.5) * 0.8; m.castShadow = m.receiveShadow = true; scr.bushes.set(gi, { mesh: m, x: wx, z: wz }); break; }
      case 'G': { const g = { gi, x: wx, z: wz, open: false, sink: 0, mesh: put(makeGate()) }; g.mesh.rotation.y = (x === 0 || x === SW - 1) ? 0 : Math.PI / 2; scr.gates.push(g); break; }
      case 'D': {
        B.add(GEO.box, T_STONE[3], lx - 0.47, 0.85, lz, 0.18, 1.7, 0.56).add(GEO.box, T_STONE[3], lx + 0.47, 0.85, lz, 0.18, 1.7, 0.56).add(GEO.box, T_CAP[0], lx, 1.8, lz, 1.16, 0.22, 0.64).add(GEO.box, T_GOLD, lx, 1.8, lz + 0.33, 0.2, 0.26, 0.04);   // marco de piedra del templo con clave dorada
        const d = { kind: 'door', gi, x: wx, z: wz, open: false, sink: 0, mesh: put(makeTempleDoor()), label: 'Examinar' };
        scr.doors.push(d); scr.interact.push(d); break;
      }
      case 'j': put(buildMojon(REGION_COLORS[z === 0 ? 'selva' : x === 0 ? 'nieve' : x === SW - 1 ? 'desierto' : 'costa'])); break;   // mojón del color del portal de ese lado
      case 'c': { const c = { kind: 'chest', x: wx, z: wz, hx: 0.38, hz: 0.3, open: false, mesh: put(makeChest()), label: 'Abrir', content: def.chest || 'coins' }; scr.chests.push(c); scr.interact.push(c); break; }
      case 's': { const s = { kind: 'sign', x: wx, z: wz, hx: 0.3, hz: 0.2, mesh: put(makeSign()), label: 'Leer', text: def.sign }; scr.signs.push(s); scr.interact.push(s); break; }
      case 'B': { const b = { x: wx, z: wz, hx: 0.45, hz: 0.45, home: { x: wx, z: wz }, ax: wx, az: wz, at: 0, mesh: put(makeBlock()) }; scr.blocks.push(b); break; }
      case 'w': { addWell(B, lx, lz); const b = put(mk(GEO.cyl, mat(0x9a6b3c), 0, 0, 0, 0.13, 0.2, 0.13)); b.position.y = 0.95; b.add(mk(GEO.cyl, mat(0xd9c9a0), 0, 0.35, 0, 0.015, 0.5, 0.015)); scr.wells.push(b); break; }
      case 'm': addCrates(B, lx, lz, rnd); break;
      case 'l': addLamp(B, lx, lz); break;
      case 'o': if (desierto) { if (rnd() < 0.5) huesos(B, lx, lz, rnd); else vasija(B, lx, lz); } else addStump(B, lx, lz, rnd); break;
      case 'p': {
        const m = put(buildArbolPienso()), fruits = new THREE.Group();
        for (const [fx, fy, fz] of [[-0.42, 1.28, 0.35], [0.38, 1.32, 0.28], [0.02, 1.48, 0.56]]) {
          const d = new THREE.Mesh(GEO.sph, pmat(0xd99b2e)); d.position.set(fx, fy, fz); d.scale.setScalar(0.11); fruits.add(d);
        }
        m.add(fruits);
        scr.interact.push({ kind: 'piensoTree', x: wx, z: wz, open: false, mesh: m, fruits, label: 'Recoger' });
        break;
      }
      case 'V': {
        const grp = put(new THREE.Group());
        grp.add(mk(GEO.box, mat(0x55687a), 0, 0.12, 0, 0.56, 0.24, 0.46));
        const stick = new THREE.Group(); stick.position.y = 0.22; stick.rotation.z = 0.45;
        stick.add(mk(GEO.cyl, mat(0x8a5a2b), 0, 0.28, 0, 0.045, 0.56, 0.045), mk(GEO.sph, mat(0xffc93c), 0, 0.58, 0, 0.11));
        grp.add(stick);
        const lv = { kind: 'lever', x: wx, z: wz, hx: 0.35, hz: 0.35, stick, label: 'Mover' };
        scr.levers.push(lv); scr.interact.push(lv); break;
      }
      case 'v': {
        S.solid[gi] = 1;
        const wm = new THREE.Mesh(GEO.box, new THREE.MeshStandardMaterial({ color: 0x2f7fe0, roughness: 0.18, transparent: true, opacity: 0.78 }));
        wm.position.set(lx, 0.12, lz); wm.scale.set(0.98, 0.24, 0.98); scr.group.add(wm);
        scr.tideTiles.push({ gi, mesh: wm }); break;
      }
      case 'M': case 'N': case 'O': case 'T': case 'L': case 'U': case 'K': case 'I': case 'Y': {   // vecinos; en la aldea 'O' es Odo, y en las pantallas con portal es el portal
        if (ch === 'O' && def.portal) {   // portal: se dibuja cerrado (gris) y setPortal() lo cambia a abierto; mira hacia dentro de la pantalla
          const pt = { kind: 'portal', gi, x: wx, z: wz, region: def.portal, open: false, mesh: null, label: 'Examinar', rot: (pCol === 0 || pCol === SW - 1) ? Math.PI / 2 : 0 };   // mirando al camino
          pt.mesh = put(buildPortal(null)); pt.mesh.rotation.y = pt.rot; scr.portal = pt; scr.interact.push(pt); break;
        }
        const def2 = NPCS[ch], m = def2.build ? def2.build() : buildPerson(def2), n = { ...m, kind: 'npc', id: ch, name: def2.name, x: wx, z: wz, r: 0.3, hx: 0.3, hz: 0.3, label: 'Hablar', dir: 0, after: def2.after,
          home: { x: wx, z: wz }, roam: def2.roam, st: 'idle', t: rnd() * 2, ph: 0, wave: 0, tx: wx, tz: wz };
        put(n.root); scr.npcs.push(n); scr.interact.push(n);
        if (ch === 'U' && !S.flags.panuelo) {
          const cl = buildPanueloProp(); cl.position.set(lx + 0.65, 0, lz + 0.45);
          cl.userData.wx = wx + 0.65; cl.userData.wz = wz + 0.45; cl.userData.flag = 'panuelo';
          scr.group.add(cl); scr.clueMesh = cl;
        } else if (ch === 'K' && !S.flags.brujula) {
          const cl = buildBrujulaProp(); cl.position.set(lx + 0.65, 0, lz + 0.45);
          cl.userData.wx = wx + 0.65; cl.userData.wz = wz + 0.45; cl.userData.flag = 'brujula';
          scr.group.add(cl); scr.clueMesh = cl;
        } else if (ch === 'I' && !S.flags.silbato) {
          const cl = buildSilbato(); cl.position.set(lx + 0.65, 0, lz + 0.45);
          cl.userData.wx = wx + 0.65; cl.userData.wz = wz + 0.45; cl.userData.flag = 'silbato';
          scr.group.add(cl); scr.clueMesh = cl;
        } else if (ch === 'Y' && !S.flags.hoja) {
          const cl = buildHojaProp(); cl.position.set(lx + 0.65, 0, lz + 0.45);
          cl.userData.wx = wx + 0.65; cl.userData.wz = wz + 0.45; cl.userData.flag = 'hoja';
          scr.group.add(cl); scr.clueMesh = cl;
        }
        break;
      }
    }
    if (!dun && ch === '.') {   // grass tufts and flowers on walkable grass
      if (desierto) {
        if (!nearPortal(x, z) && !nearPirMouth(x, z) && rnd() < 0.025) B.add(GEO.lump, 0xc07148, lx + (rnd() - 0.5) * 0.5, 0.04, lz + (rnd() - 0.5) * 0.5, 0.14, 0.06, 0.12, rnd() * 3);
      } else if (nieve) {
        if (!nearPortal(x, z) && !nearCastMouth(x, z) && rnd() < 0.025) B.add(GEO.lump, 0xdff4ff, lx + (rnd() - 0.5) * 0.5, 0.04, lz + (rnd() - 0.5) * 0.5, 0.16, 0.06, 0.14, rnd() * 3);
      } else if (costa) {
        if (!nearPortal(x, z) && !nearFortMouth(x, z) && rnd() < 0.03) concha(B, lx + (rnd() - 0.5) * 0.5, lz + (rnd() - 0.5) * 0.5, rnd);
      } else if (selva) {
        if (rnd() < 0.7) tufts.push([lx + (rnd() - 0.5) * 0.8, lz + (rnd() - 0.5) * 0.8, 0.85 + rnd() * 0.65, rnd() * TAU]);
        if (!nearPortal(x, z) && !nearMouth(x, z)) {
          if (rnd() < 0.045) helecho(B, lx + (rnd() - 0.5) * 0.3, lz + (rnd() - 0.5) * 0.3, rnd);
          else if (rnd() < 0.055) florFuerte(B, lx + (rnd() - 0.5) * 0.4, lz + (rnd() - 0.5) * 0.4, [0xe5484d, 0xff8a00, 0xd94fd0, 0xff5aa8, 0xffd23c, 0x9a3fe0][(rnd() * 6) | 0]);
        }
      } else {
        if (rnd() < (def.kind === 'forest' ? 0.75 : 0.3)) tufts.push([lx + (rnd() - 0.5) * 0.8, lz + (rnd() - 0.5) * 0.8, 0.8 + rnd() * 0.7, rnd() * TAU]);
        if (rnd() < (def.kind === 'forest' ? 0.12 : 0.3)) flowers.push([lx + (rnd() - 0.5) * 0.7, lz + (rnd() - 0.5) * 0.7, rnd()]);
      }
    }
  }
  if (!dun && !desierto && !nieve && !costa && def.sz === 4) {   // the cliff that closes the forest/selva to the north: one continuous wall, open only where the cave/temple mouth or portal is
    const p = rows[0].indexOf('O'), hole = mCol >= 0 ? mCol : p;
    cliffWall(B, 0, SW, scr.ox, 0.5, hole >= 0 ? { x: scr.ox + hole + 0.5, rx: 1.62, ry: 2.3 } : null);
  }
  if (def.kind === 'village') {
    addDecor(B, scr);
    const tb = buildTablon(); tb.position.set(12.85, 0, 7.5); scr.group.add(tb);
    scr.props.push({ x: scr.ox + 12.85, z: scr.oz + 7.5, hx: 0.72, hz: 0.22 });
    scr.interact.push({ kind: 'tablon', x: scr.ox + 12.85, z: scr.oz + 7.5, label: 'Leer' });
    {   // Mila in front of the west end of the stall, in the open: the awning and the counter would hide her, and from there the sign is never the nearest thing to talk to
      const d2 = NPCS.mila, m = buildPerson(d2), wx = scr.ox + 13.7, wz = scr.oz + 4.75;
      const n = { ...m, kind: 'npc', id: 'mila', name: d2.name, x: wx, z: wz, r: 0.3, hx: 0.3, hz: 0.3, label: 'Hablar', dir: 0, after: d2.after,
        home: { x: wx, z: wz }, roam: 0, still: true, st: 'idle', t: 1, ph: 0, wave: 0, tx: wx, tz: wz };
      n.root.position.set(13.7, 0, 4.75); scr.group.add(n.root); scr.npcs.push(n); scr.interact.push(n);
    }
    for (const [kind, x, z, roam] of VILLAGE_ANIMALS) {
      const m = kind === 'cat' ? buildCat() : buildChicken(), wx = scr.ox + x, wz = scr.oz + z;
      m.root.position.set(x, 0, z); scr.group.add(m.root);
      scr.animals.push({ ...m, kind, x: wx, z: wz, r: 0.2, home: { x: wx, z: wz }, roam, speed: kind === 'cat' ? 1.5 : 0.9, st: 'idle', t: Math.random() * 3, ph: 0, dir: Math.random() * TAU, tx: wx, tz: wz });
    }
    for (const [flag, ch, lx, lz] of [['bossDead', 'U', 4.5, 5.5], ['escorpionDead', 'K', 16.5, 5.5], ['osoDead', 'I', 5.5, 9.5], ['cangrejoDead', 'Y', 16.5, 9.5]]) {
      if (!S.flags[flag]) continue;
      const d2 = NPCS[ch], m = d2.build ? d2.build() : buildPerson(d2), wx = scr.ox + lx, wz = scr.oz + lz;
      const n = { ...m, kind: 'npc', id: ch, name: d2.name, x: wx, z: wz, r: 0.3, hx: 0.3, hz: 0.3, label: 'Hablar', dir: 0, after: null,
        home: { x: wx, z: wz }, roam: 0.5, st: 'idle', t: rnd() * 2, ph: 0, wave: 0, tx: wx, tz: wz };
      n.root.position.set(lx, 0, lz); scr.group.add(n.root); scr.npcs.push(n); scr.interact.push(n);
    }
    if (gemasEncendidas().length >= REGION_ORDER.length) {
      const cp = buildPortal(PORTAL_CENTRO); cp.position.set(10.5, 0, 4.5); scr.group.add(cp); scr.centerPortal = cp;
      scr.props.push({ x: scr.ox + 10.5, z: scr.oz + 4.5, hx: 0.9, hz: 0.3 });
      scr.interact.push({ kind: 'centerPortal', x: scr.ox + 10.5, z: scr.oz + 4.5, hx: 0.9, hz: 0.5, label: 'Cruzar' });
    }
  }
  scr.group.add(makeFloor(scr));
  if (water.length) scr.group.add(makeWater(scr, water, def.kind === 'village'));
  if (us.length) {   // one piece for the whole block of u, scaled to fill it: the piece is drawn for a 2x2 block and sits on the corner its tiles share
    const xs = us.map(t => t[0]), zs = us.map(t => t[1]), cx = (Math.min(...xs) + Math.max(...xs) + 1) / 2, cz = (Math.min(...zs) + Math.max(...zs) + 1) / 2;
    const g = new THREE.Group(); g.position.set(cx, 0, cz); g.scale.setScalar(Math.min(Math.max(...xs) - Math.min(...xs) + 1, Math.max(...zs) - Math.min(...zs) + 1) / 2 * 0.95); scr.group.add(g);
    const m = new THREE.Mesh(fountainGeo(), MAT.static); m.name = 'fountain'; m.castShadow = m.receiveShadow = true; g.add(m);
    scr.fountains.push({ x: scr.ox + cx, z: scr.oz + cz, tiles: us.length });
    const jet = new THREE.Mesh(GEO.cyl, JET_MAT); jet.position.set(0, 1.2, 0); jet.scale.set(0.08, 0.55, 0.08); g.add(jet);
    const drops = [0, 1, 2, 3].map(() => { const d = new THREE.Mesh(GEO.sph, JET_MAT); d.scale.setScalar(0.065); d.position.set(0, 1.2, 0); g.add(d); return d; });
    const gpos = [[0, -0.72], [0.72, 0], [-0.72, 0], [0, 0.72]], gems = {};   // las cuatro gemas sobre el pretil: norte, este, oeste, sur
    REGION_ORDER.forEach((n, i) => { const gm = gem(null, 0.9); gm.position.set(gpos[i][0], 0.56, gpos[i][1]); gm.scale.setScalar(2.2); g.add(gm); gems[n] = gm; });
    scr.fountain = { jet, drops, gems, x: 0, z: 0 };   // jet, drops and gems live in the scaled group, so the animation stays in the piece's own units
    syncFountain(scr);
  }
  scr.group.add(B.buildChunks(CHUNK));
  if (HB.parts.length) scr.group.add(HB.buildChunks(CHUNK, HOUSE_MAT));
  if (DB.parts.length) scr.group.add(DB.buildChunks(CHUNK));
  if (tufts.length) scr.group.add(chunked(tufts, CHUNK * 2, selva ? makeJungleGrass : makeGrass));   // tufts and flowers are small: blocks twice as big keep the draw calls down
  if (flowers.length) scr.group.add(chunked(flowers, CHUNK * 2, makeFlowers));
  scr.group.visible = false;
  world.add(scr.group);
  return scr;
}

// Scenery beyond the playable cells, one group per zone: only the zone Pip is in is drawn.
// Outside, where the dungeon sits there is a hillside of earth and rock rising to the north, with the cave mouth in the F3 passage column.
// Inside, the dungeon is walled in by solid rock, kept low to the south so it never hides Pip, and the way out to the forest glows with daylight.
function buildOutskirts() {
  const reg = S.region;
  if (reg.id === 'este') { buildOutskirtsEste(reg); return; }
  if (reg.id === 'oeste') { buildOutskirtsOeste(reg); return; }
  if (reg.id === 'sur') { buildOutskirtsSur(reg); return; }
  // Solo se arma el decorado de la zona que la región tiene: roca y salida del templo si hay mazmorra, bosque y cerro si hay afuera.
  const wantIn = reg.screens.some(d => isDungeon(d.kind)), wantOut = reg.screens.some(d => !isDungeon(d.kind));
  const regPortals = reg.screens.filter(d => d.portal).map(d => { const r = d.map.findIndex(x => x.includes('O')), c = r < 0 ? -1 : d.map[r].indexOf('O'); return { id: d.id, x: d.sx * SW + c + 0.5, z: d.sz * SH + r + 0.5 }; });
  const mouthScr = reg.screens.find(d => d.kind !== 'dungeon' && d.sz === 4 && [...d.map[0]].some(ch => !SOLID_CH.has(ch)));
  const mouthX = mouthScr ? mouthScr.sx * SW + [...mouthScr.map[0]].findIndex(ch => !SOLID_CH.has(ch)) + 0.5 : null;
  const out = new THREE.Group(), inn = new THREE.Group();
  const SOIL = [0x2a211a, 0x3d3026, 0x221a14, 0x4a3a2c], SLAB = [0x7d7064, 0x8a7c6e, 0x6b5f53, 0x94867a];   // the rock the dungeon is dug into: dark warm earth in strata, lighter stones
  const rockH = (x, z) => 1.75 + 0.22 * Math.sin(x * 0.6 + z * 0.8) + 0.14 * Math.sin(x * 1.7 - z * 1.1 + 1.3) + 0.08 * Math.sin(x * 3.1 + z * 2.7);
  const rockC = (x, z, c) => { const b = Math.floor((z + 0.8 * Math.sin(x * 0.45) + 0.4 * Math.sin(x * 1.3 + 1)) * 0.9); c.setHex(SOIL[((b % 4) + 4) % 4]); };
  for (let sz = -1; sz <= GH / SH; sz++) for (let sx = -1; sx <= GW / SW; sx++) {   // one mesh per cell, so the off-screen ones are culled
    if (reg.screens.some(d => d.sx === sx && d.sz === sz) || (sz <= 3 ? !wantIn : !wantOut)) continue;   // shortcut: sz <= 3 es la zona de mazmorra de la grilla actual
    const B = new Builder(), rnd = rng(9001 + sx * 17 + (sz > 3 ? sz - 2 : sz) * 131);   // the outside rows moved 2 cells north: same seeds as before
    if (sz <= 3) {   // dungeon side: the same dark rock as the south, as one mass taller than the walls instead of blocks that look like floor tiles
      const wx = sx * SW, wz = sz * SH;
      B.raw(relief(0, 0, SW, SH, 0.5, (x, z) => rockH(wx + x, wz + z), rockC, 2));
      for (let i = 0; i < 30; i++) { const x = 0.6 + rnd() * (SW - 1.2), z = 0.6 + rnd() * (SH - 1.2), s = rnd() < 0.5 ? 0.4 + rnd() * 0.3 : 0.8 + rnd() * 0.5; B.add(GEO.lump, SLAB[(rnd() * 4) | 0], x, rockH(wx + x, wz + z) + s * 0.3, z, s, s * 0.62, s * 0.8, rnd() * 3); }
    }
    else {
      const step = reg.id === 'norte' ? 2.2 : 1.5;
      for (let z = sz === 4 ? 1.5 : 0; z < SH; z += step) for (let x = 0; x < SW; x += step) {
        const px = x + step * 0.5 + (rnd() - 0.5) * 0.6, pz = z + step * 0.5 + (rnd() - 0.5) * 0.6;
        if (regPortals.some(t => Math.abs(t.x - (sx * SW + px)) < 3.5 && Math.abs(t.z - (sz * SH + pz)) < 3.5)) {   // los árboles de afuera no tapan los portales, pero el terreno no queda una franja lisa
          const k = rnd();
          if (k < 0.6) { const s = 0.9 + rnd() * 0.9; for (const [dx, dz] of [[0, 0], [0.3, 0.14], [-0.24, 0.2], [0.12, -0.26]]) B.add(GEO.pyr, GREENS[(rnd() * GREENS.length) | 0], px + dx * s, 0.22 * s, pz + dz * s, 0.1 * s, 0.55 * s, 0.1 * s, rnd() * 3, 0.3); }
          else if (k < 0.88) { const s = 0.5 + rnd() * 0.45; B.add(GEO.lump, GREENS[(rnd() * GREENS.length) | 0], px, s * 0.25, pz, s, s * 0.55, s, rnd() * 3); }
          else { const s = 0.35 + rnd() * 0.3; B.add(GEO.lump, STONE[(rnd() * 4) | 0], px, s * 0.2, pz, s, s * 0.5, s * 0.8, rnd() * 3); }
          continue;
        }
        if (reg.id === 'norte') addJungleTree(B, px, pz, true, rnd);
        else {
          const h = 1.5 + rnd() * 0.7, w = 1.0 + rnd() * 0.3, g1 = GREENS[(rnd() * GREENS.length) | 0], g2 = GREENS[(rnd() * GREENS.length) | 0];
          B.add(GEO.cyl, 0x8a5a2b, px, h * 0.22, pz, 0.13, h * 0.44, 0.13);
          for (let i = 0; i < 3; i++) { const r = (0.62 - i * 0.14) * w; B.add(GEO.cone, i & 1 ? g2 : g1, px, h * (0.5 + i * 0.2), pz, r, h * 0.36, r); }
        }
      }
    }
    if (sz === 4) cliffWall(B, 0, SW, sx * SW, 0.5);   // the cliff goes on past the sides of the world, into the forest edge
    const g = B.buildChunks(CHUNK); g.traverse(o => { o.castShadow = false; }); g.position.set(sx * SW, 0, sz * SH); (sz <= 3 ? inn : out).add(g);
  }
  if (wantOut) {
  const H = new Builder(), hr = rng(5150);
  const pnx = (regPortals.find(t => t.id === 'F1') || { x: 30.5 }).x;   // la columna del portal norte, en el acantilado de F1   // the hill above the dungeon: rounded relief climbing to the north, cooler grass on top, rock where it is steep
  const CREST = [0x8a7a66, 0x7b6c5b];
  const hillH = (x, z) => { z -= 30; const d = 30.9 - z;   // the outside moved 30 tiles north: the hill keeps the shape and colours it had
  return cliffTop(x) - 0.2 + 8.2 * d * d / (d * d + 60) + Math.min(1, d / 3) * (0.9 * Math.sin(x * 0.42 + z * 0.31) + 0.5 * Math.sin(x * 0.83 - z * 0.57 + 2.1) + 0.22 * Math.sin(x * 1.5 + z * 1.3 + 0.7)); };
  const hillC = (x, z, c, sl) => { z -= 30; const n = Math.sin(x * 1.3 + z * 0.7) * Math.cos(x * 0.6 - z * 1.1); c.setHex(SUMMIT[n > 0.25 ? 1 : n < -0.3 ? 2 : 0]).lerp(_c.setHex(CREST[n > 0 ? 0 : 1]), clamp((sl - 0.55) / 0.45, 0, 1)); };
  for (let x = -20; x < GW + 20; x += 10) for (let z = 10.9; z < 60; z += 10) H.raw(relief(x, z, x + 10, z + 10, 0.625, hillH, hillC, z + 10 >= 60.9 ? 1 : 0, mouthX !== null ? (x0) => Math.abs(x0 - mouthX) < 2.6 : () => false));
  const plant = (r, x, z) => {   // one tuft, rock, bush or tree on the relief; r = the stream of the stretch it belongs to
    const y = hillH(x, z), k = r();
    if ((Math.abs(x - pnx) < 3 || (mouthX !== null && Math.abs(x - mouthX) < 3)) && z > 59.3) return;
    if (k < 0.6) { const s = 0.7 + r() * 0.8; for (const [dx, dz] of [[0, 0], [0.1, 0.05], [-0.09, 0.06]]) H.add(GEO.pyr, SUMMIT[(r() * 3) | 0], x + dx * s, y + 0.15 * s, z + dz * s, 0.055 * s, 0.42 * s, 0.055 * s, r() * 3, 0.3); }
    else if (k < 0.8) { const s = 0.28 + r() * 0.6; H.add(GEO.lump, STONE[(r() * 4) | 0], x, y + s * 0.2, z, s, s * 0.7, s * 0.85, r() * 3); }
    else if (k < 0.88) { const s = 0.32 + r() * 0.24; H.add(GEO.lump, GREENS[(r() * GREENS.length) | 0], x, y + s * 0.6, z, s, s * 0.8, s, r() * 3).add(GEO.lump, GREENS[(r() * GREENS.length) | 0], x + s * 0.6, y + s * 0.45, z + 0.1, s * 0.7, s * 0.6, s * 0.7, r() * 3); }
    else {
      const th = 1.1 + r() * 1.5, w = 0.8 + r() * 0.5, g1 = GREENS[(r() * GREENS.length) | 0], g2 = GREENS[(r() * GREENS.length) | 0];
      H.add(GEO.cyl, 0x8a5a2b, x, y + th * 0.22, z, 0.11 + th * 0.02, th * 0.44, 0.11 + th * 0.02);
      if (r() < 0.7) for (let j = 0; j < 3; j++) { const q = (0.62 - j * 0.14) * w; H.add(GEO.cone, j & 1 ? g2 : g1, x, y + th * (0.5 + j * 0.2), z, q, th * 0.36, q); }
      else H.add(GEO.lump, g1, x, y + th * 0.7, z, 0.5 * w, th * 0.36, 0.5 * w, r() * 3).add(GEO.lump, g2, x + 0.22, y + th * 0.9, z - 0.08, 0.32 * w, th * 0.24, 0.32 * w, r() * 3);
    }
  };
  for (let i = 0; i < 300; i++) { const x = -20 + hr() * 100, z = i < 230 ? 51 + hr() * 9.5 : 36 + hr() * 15; plant(hr, x, z); }   // tufts, rocks, bushes and trees of different sizes
  H.add(GEO.box, SUMMIT[0], 20, 5.8, -7.5, 120, 11.6, 45);   // x from -40 (where it reached before) to GW + 20   // plateau behind the crest, so nothing behind the hill shows the void
  if (mouthX !== null) {   // boca del templo en el acantilado norte de la selva
    H.add(GEO.box, 0x020203, mouthX, 1.15, 59.9, 2.9, 2.3, 1.9).add(GEO.box, T_STONE[2], mouthX, 0.03, 60.3, 2.5, 0.06, 2.2).add(GEO.box, CLIFF[1], mouthX, 2.9, 60.4, 3.5, 1.2, 1.6, 0, 0.06);
    for (let i = 0; i <= 12; i++) { const a = Math.PI * i / 12; H.add(GEO.box, i === 6 ? T_GOLD : i % 2 ? T_CAP[0] : T_STONE[1], mouthX - Math.cos(a) * 1.62, 0.1 + Math.sin(a) * 2.3, 60.95, 0.58, 0.62, 1.15, 0, 0, Math.atan2(2.3 * Math.cos(a), 1.62 * Math.sin(a))); }
    for (const [sx, sz] of [[mouthX - 2.0, 61.3], [mouthX + 2.1, 61.25]]) H.add(GEO.lump, T_MOSS[0], sx, 0.16, sz, 0.34, 0.2, 0.3);
  }
  const hg = H.buildChunks(10); hg.traverse(o => { o.castShadow = false; }); out.add(hg);
  }
  if (wantIn) {
  const F = new Builder(), fr = rng(31337);   // south of the dungeon: the same dark rock, kept low so it never hides Pip
  const earthH = (x, z) => 0.36 + 0.13 * Math.sin(x * 0.7 + z * 0.9) + 0.08 * Math.sin(x * 1.9 - z * 1.3 + 1.1) + 0.06 * Math.sin(x * 0.31 + 2.2);
  for (let x = -20; x < GW + 20; x += 10) for (let z = 60; z < 78; z += 9) F.raw(relief(x, z, x + 10, z + 9, 0.5, earthH, rockC));
  for (let x = -19; x < 80; x += 2.4) {   // big stones against the wall, where the blur is weakest (none in front of the way out)
    const s = 0.7 + fr() * 0.7, px = x + fr() * 1.2, pz = 60.5 + fr() * 0.9;
    if (Math.abs(px - 10.5) < 2.6) continue;
    F.add(GEO.lump, SLAB[(fr() * 4) | 0], px, earthH(px, pz) + s * 0.3, pz, s, s * 0.6, s * 0.8, fr() * 3);
  }
  for (let i = 0; i < 70; i++) { const x = -20 + fr() * 100, z = 61.6 + fr() * 16, s = fr() < 0.5 ? 0.35 + fr() * 0.25 : 0.7 + fr() * 0.5; F.add(GEO.lump, SLAB[(fr() * 4) | 0], x, earthH(x, z) + s * 0.3, z, s, s * 0.62, s * 0.8, fr() * 3); }
  for (let i = 0; i < 26; i++) { const x = -20 + fr() * 100, z = 60.4 + fr() * 17; F.add(GEO.box, 0x0a0806, x, earthH(x, z) + 0.02, z, 0.14, 0.08, 1.6 + fr() * 1.8, fr() * 3); }   // cracks
  for (const [x, z, a] of [[6.2, 61.4, 0.4], [6.9, 62.2, 1.2], [7.9, 62.7, 0.2], [14.6, 61.2, 2.2], [15.2, 62.0, 1.5]]) F.add(GEO.cyl, 0x4a3524, x, earthH(x, z) + 0.05, z, 0.09, 1.1, 0.09, a, 0, Math.PI / 2);   // roots coming out of the wall
  const fg = F.buildChunks(10); fg.traverse(o => { o.castShadow = false; }); inn.add(fg);
  // the way out to the forest: a low stone arch in the south wall of D1, daylight in the opening and warm light spilling over the floor
  const EX = new Builder();
  for (const x of [9.5, 11.5]) EX.add(GEO.box, T_STONE[3], x, 0.6, 59.6, 0.5, 1.2, 0.95);   // el arco de salida de D1, en la piedra del templo
  for (let i = 0; i <= 6; i++) { const a = Math.PI * i / 6; EX.add(GEO.box, i === 3 ? T_GOLD : i % 2 ? T_CAP[0] : T_STONE[1], 10.5 - Math.cos(a) * 1.0, 0.6 + Math.sin(a) * 0.62, 59.6, 0.56, 0.42, 0.95, 0, 0, Math.atan2(0.62 * Math.cos(a), 1.0 * Math.sin(a))); }
  const eg = EX.buildChunks(CHUNK); eg.traverse(o => { o.castShadow = false; }); inn.add(eg);
  const glow = new THREE.Mesh(GEO.box, new THREE.MeshBasicMaterial({ color: 0xffe6a8 })); glow.position.set(10.5, 0.5, 59.95); glow.scale.set(1.5, 1.0, 0.12);
  const gc = document.createElement('canvas'); gc.width = gc.height = 64;
  const gg = gc.getContext('2d'), gr = gg.createLinearGradient(0, 64, 0, 0); gr.addColorStop(0, 'rgba(255,214,130,0.9)'); gr.addColorStop(1, 'rgba(255,214,130,0)'); gg.fillStyle = gr; gg.fillRect(0, 0, 64, 64);
  const spill = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 3), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(gc), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }));
  spill.rotation.x = -Math.PI / 2; spill.position.set(10.5, 0.03, 58.4);
  inn.add(glow, spill);
  }
  S.scenery = { in: inn, out };
  world.add(inn, out);
}

function buildOutskirtsEste(reg) {   // alrededores del Desierto (sx 0..2, sz 0..2) y de la Pirámide (sx 3..6, sz 0..2)
  const out = new THREE.Group(), inn = new THREE.Group();
  const regPortals = reg.screens.filter(d => d.portal).map(d => { const r = d.map.findIndex(x => x.includes('O')), c = r < 0 ? -1 : d.map[r].indexOf('O'); return { id: d.id, x: d.sx * SW + c + 0.5, z: d.sz * SH + r + 0.5 }; });
  const SAND = [0xd4ae6c, 0xc49a58, 0xe3c68b, 0xba8f4e], PYR_ROCK = [0x4a3418, 0x5c4222, 0x3b2812, 0x6b4e28];
  const duneH = (x, z) => 0.45 + 0.35 * Math.sin(x * 0.35 + z * 0.25) + 0.2 * Math.sin(x * 0.9 - z * 0.7);
  const duneC = (x, z, c) => { const b = Math.floor((x * 0.3 + z * 0.25 + Math.sin(x * 0.4)) * 1.4); c.setHex(SAND[((b % 4) + 4) % 4]); };
  const pyrH = (x, z) => 1.7 + 0.2 * Math.sin(x * 0.6 + z * 0.7) + 0.12 * Math.sin(x * 1.5 - z * 1.1);
  const pyrC = (x, z, c) => { const b = Math.floor((z + 0.6 * Math.sin(x * 0.45)) * 0.9); c.setHex(PYR_ROCK[((b % 4) + 4) % 4]); };
  // Afuera: dunas alrededor de E1-E9 (salvo sx=3, donde va la Pirámide)
  for (let sz = -1; sz <= 3; sz++) for (let sx = -1; sx <= 2; sx++) {
    if (reg.screens.some(d => d.sx === sx && d.sz === sz)) continue;
    const B = new Builder(), rnd = rng(9201 + sx * 31 + sz * 137), wx = sx * SW, wz = sz * SH;
    B.raw(relief(0, 0, SW, SH, 1.0, (x, z) => duneH(wx + x, wz + z), duneC, 2));
    for (let z = 1.5; z < SH; z += 3.5) for (let x = 1.5; x < SW; x += 3.5) {
      const px = x + (rnd() - 0.5) * 1.4, pz = z + (rnd() - 0.5) * 1.4, y = duneH(wx + px, wz + pz);
      if (regPortals.some(t => Math.abs(t.x - (wx + px)) < 4 && Math.abs(t.z - (wz + pz)) < 4)) continue;
      if (rnd() < 0.45) { B.add(GEO.cyl, 0x4f8a3a, px, y + 0.75, pz, 0.16, 1.5, 0.16); B.add(GEO.sph, 0x3a6a2b, px, y + 1.45, pz, 0.15, 0.12, 0.15); }
      else if (rnd() < 0.8) B.add(GEO.lump, 0xa85a34, px, y + 0.25, pz, 0.45, 0.3, 0.4, rnd() * 3);
    }
    const g = B.buildChunks(CHUNK); g.traverse(o => { o.castShadow = false; }); g.position.set(wx, 0, wz); out.add(g);
  }
  // Gran Pirámide exterior en sx = 3 (x = 60..76, z = 0..45) con puerta oscura en E6 (x = 60, z = 22.5)
  const PB = new Builder(), PR = rng(7310), SILLS = [0xd8b57a, 0xc9a468, 0xe0c48f];
  PB.raw(relief(60, -15, 78, 60, 1.5, duneH, duneC, 1));
  for (let lv = 0; lv < 10; lv++) {
    const x0 = 60 + lv * 1.3, w = 18 - lv * 1.3, z0 = 22.5, d = 45 - lv * 2.8, y = 0.7 + lv * 1.4;
    if (lv < 2) {   // deja abierta la boca central en z = 22.5 (de 20.5 a 24.5)
      PB.add(GEO.box, SILLS[lv % 3], x0 + w / 2, y, 10.25, w, 1.4, 20.5);
      PB.add(GEO.box, SILLS[(lv + 1) % 3], x0 + w / 2, y, 34.75, w, 1.4, 20.5);
    } else {
      PB.add(GEO.box, SILLS[lv % 3], x0 + w / 2, y, z0, w, 1.4, d);
    }
  }
  PB.add(GEO.box, 0x020203, 60.9, 1.25, 22.5, 2.2, 2.5, 2.8)
    .add(GEO.box, T_STONE[2], 60.5, 0.03, 22.5, 2.4, 0.06, 3.0)
    .add(GEO.box, T_CAP[0], 59.9, 1.3, 20.7, 0.7, 2.6, 0.7)
    .add(GEO.box, T_CAP[0], 59.9, 1.3, 24.3, 0.7, 2.6, 0.7)
    .add(GEO.box, T_CAP[1], 59.9, 2.75, 22.5, 0.85, 0.55, 4.4)
    .add(GEO.box, T_GOLD, 59.48, 2.75, 22.5, 0.08, 0.35, 0.5);
  for (let i = 0; i < 24; i++) PB.add(GEO.lump, 0xa85a34, 60.4 + PR() * 12, 0.25, PR() * 45, 0.4 + PR() * 0.3, 0.25, 0.4, PR() * 3);
  const pg = PB.buildChunks(CHUNK); pg.traverse(o => { o.castShadow = false; }); out.add(pg);
  // Adentro de la Pirámide (sx 3..6, sz 0..2): roca oscura alrededor y suelo bajo al sur para no tapar a Pip
  for (let sz = -1; sz <= 3; sz++) for (let sx = 2; sx <= 7; sx++) {
    if (reg.screens.some(d => d.sx === sx && d.sz === sz)) continue;
    const B = new Builder(), rnd = rng(9401 + sx * 17 + sz * 131), wx = sx * SW, wz = sz * SH;
    const low = sz === 3;
    B.raw(relief(0, 0, SW, SH, low ? 1.0 : 0.8, (x, z) => low ? 0.36 + 0.1 * Math.sin((wx + x) * 0.7 + (wz + z) * 0.9) : pyrH(wx + x, wz + z), pyrC, low ? 0 : 2));
    for (let i = 0; i < 16; i++) { const x = 1 + rnd() * (SW - 2), z = 1 + rnd() * (SH - 2), s = 0.4 + rnd() * 0.45; B.add(GEO.lump, 0x8a6c44, x, (low ? 0.38 : pyrH(wx + x, wz + z)) + s * 0.2, z, s, s * 0.55, s * 0.75, rnd() * 3); }
    const g = B.buildChunks(CHUNK); g.traverse(o => { o.castShadow = false; }); g.position.set(wx, 0, wz); inn.add(g);
  }
  // Arco de salida de P1 (x = 60, z = 22.5) con brillo cálido del desierto
  const EX = new Builder();
  for (const z of [21.5, 23.5]) EX.add(GEO.box, T_STONE[3], 60.4, 0.6, z, 0.95, 1.2, 0.5);
  for (let i = 0; i <= 6; i++) { const a = Math.PI * i / 6; EX.add(GEO.box, i === 3 ? T_GOLD : i % 2 ? T_CAP[0] : T_STONE[1], 60.4, 0.6 + Math.sin(a) * 0.62, 22.5 - Math.cos(a) * 1.0, 0.95, 0.42, 0.56, Math.atan2(0.62 * Math.cos(a), 1.0 * Math.sin(a))); }
  const eg = EX.buildChunks(CHUNK); eg.traverse(o => { o.castShadow = false; }); inn.add(eg);
  const glow = new THREE.Mesh(GEO.box, new THREE.MeshBasicMaterial({ color: 0xffe6a8 })); glow.position.set(60.05, 0.5, 22.5); glow.scale.set(0.12, 1.0, 1.5);
  const gc = document.createElement('canvas'); gc.width = gc.height = 64;
  const gg = gc.getContext('2d'), gr = gg.createLinearGradient(0, 0, 64, 0); gr.addColorStop(0, 'rgba(255,214,130,0.9)'); gr.addColorStop(1, 'rgba(255,214,130,0)'); gg.fillStyle = gr; gg.fillRect(0, 0, 64, 64);
  const spill = new THREE.Mesh(new THREE.PlaneGeometry(3, 2.2), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(gc), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }));
  spill.rotation.x = -Math.PI / 2; spill.position.set(61.6, 0.03, 22.5);
  inn.add(glow, spill);
  S.scenery = { in: inn, out };
  world.add(inn, out);
}

function buildOutskirtsOeste(reg) {   // alrededores de la Nieve (sx 4..6, sz 0..2) y del Castillo de hielo (sx 0..3, sz 0..2)
  const out = new THREE.Group(), inn = new THREE.Group();
  const regPortals = reg.screens.filter(d => d.portal).map(d => { const r = d.map.findIndex(x => x.includes('O')), c = r < 0 ? -1 : d.map[r].indexOf('O'); return { id: d.id, x: d.sx * SW + c + 0.5, z: d.sz * SH + r + 0.5 }; });
  const SNOW = [0xe9f1fc, 0xd8e8fa, 0xffffff, 0xc8dcf4], CAST_ROCK = [0x1c2b3d, 0x263a52, 0x152230, 0x2f4866];
  const hillH = (x, z) => 0.45 + 0.35 * Math.sin(x * 0.3 + z * 0.25) + 0.2 * Math.sin(x * 0.85 - z * 0.7);
  const hillC = (x, z, c) => { const b = Math.floor((x * 0.3 + z * 0.25 + Math.sin(x * 0.4)) * 1.4); c.setHex(SNOW[((b % 4) + 4) % 4]); };
  const castH = (x, z) => 1.7 + 0.2 * Math.sin(x * 0.6 + z * 0.7) + 0.12 * Math.sin(x * 1.5 - z * 1.1);
  const castC = (x, z, c) => { const b = Math.floor((z + 0.6 * Math.sin(x * 0.45)) * 0.9); c.setHex(CAST_ROCK[((b % 4) + 4) % 4]); };
  // Afuera: colinas nevadas y pinos alrededor de O1-O9 (sx 4..6, sz 0..2)
  for (let sz = -1; sz <= 3; sz++) for (let sx = 4; sx <= 7; sx++) {
    if (reg.screens.some(d => d.sx === sx && d.sz === sz)) continue;
    const B = new Builder(), rnd = rng(9501 + sx * 31 + sz * 137), wx = sx * SW, wz = sz * SH;
    B.raw(relief(0, 0, SW, SH, 1.0, (x, z) => hillH(wx + x, wz + z), hillC, 2));
    for (let z = 1.5; z < SH; z += 3.2) for (let x = 1.5; x < SW; x += 3.2) {
      const px = x + (rnd() - 0.5) * 1.2, pz = z + (rnd() - 0.5) * 1.2, y = hillH(wx + px, wz + pz);
      if (regPortals.some(t => Math.abs(t.x - (wx + px)) < 4 && Math.abs(t.z - (wz + pz)) < 4)) continue;
      if (rnd() < 0.6) pinoNevado(B, px, pz, 1.7 + rnd() * 0.7);
      else if (rnd() < 0.85) B.add(GEO.lump, 0x7d8794, px, y + 0.22, pz, 0.42, 0.28, 0.38, rnd() * 3);
    }
    const g = B.buildChunks(CHUNK); g.traverse(o => { o.castShadow = false; }); g.position.set(wx, 0, wz); out.add(g);
  }
  // Castillo exterior en sx = 3 (x = 62..80, z = 0..45) con puerta oscura en O4 (x = 80, z = 22.5)
  const CB = new Builder(), CR = rng(7510), WALL = [0x9bb8d4, 0x8aa8c4, 0xb5cfe8];
  CB.raw(relief(60, -15, 80, 60, 1.5, hillH, hillC, 1));
  CB.add(GEO.box, WALL[0], 71, 2.2, 10.25, 16, 4.4, 20.5)
    .add(GEO.box, WALL[1], 71, 2.2, 34.75, 16, 4.4, 20.5)
    .add(GEO.box, WALL[2], 71, 4.8, 22.5, 14, 2.4, 42)
    .add(GEO.box, 0xf2f7ff, 71, 6.1, 22.5, 14.4, 0.35, 42.4)
    .add(GEO.box, 0x020203, 79.1, 1.25, 22.5, 2.2, 2.5, 2.8)
    .add(GEO.box, T_STONE[2], 79.5, 0.03, 22.5, 2.4, 0.06, 3.0)
    .add(GEO.box, 0x8fd8ff, 80.1, 1.3, 20.7, 0.7, 2.6, 0.7)
    .add(GEO.box, 0x8fd8ff, 80.1, 1.3, 24.3, 0.7, 2.6, 0.7)
    .add(GEO.box, 0xbfe9ff, 80.1, 2.75, 22.5, 0.85, 0.55, 4.4);
  for (let i = 0; i < 20; i++) CB.add(GEO.lump, 0xdff4ff, 66 + CR() * 12, 0.25, CR() * 45, 0.4 + CR() * 0.3, 0.25, 0.4, CR() * 3);
  const cg = CB.buildChunks(CHUNK); cg.traverse(o => { o.castShadow = false; }); out.add(cg);
  // Adentro del Castillo (sx 0..3, sz 0..2): roca helada alrededor y suelo bajo al sur para no tapar a Pip
  for (let sz = -1; sz <= 3; sz++) for (let sx = -1; sx <= 4; sx++) {
    if (reg.screens.some(d => d.sx === sx && d.sz === sz)) continue;
    const B = new Builder(), rnd = rng(9601 + sx * 17 + sz * 131), wx = sx * SW, wz = sz * SH;
    const low = sz === 3;
    B.raw(relief(0, 0, SW, SH, low ? 1.0 : 0.8, (x, z) => low ? 0.36 + 0.1 * Math.sin((wx + x) * 0.7 + (wz + z) * 0.9) : castH(wx + x, wz + z), castC, low ? 0 : 2));
    for (let i = 0; i < 16; i++) { const x = 1 + rnd() * (SW - 2), z = 1 + rnd() * (SH - 2), s = 0.4 + rnd() * 0.45; B.add(GEO.lump, 0x4f7fa8, x, (low ? 0.38 : castH(wx + x, wz + z)) + s * 0.2, z, s, s * 0.55, s * 0.75, rnd() * 3); }
    const g = B.buildChunks(CHUNK); g.traverse(o => { o.castShadow = false; }); g.position.set(wx, 0, wz); inn.add(g);
  }
  // Arco de salida de C1 (x = 80, z = 22.5) con brillo frío de la nieve
  const EX = new Builder();
  for (const z of [21.5, 23.5]) EX.add(GEO.box, T_STONE[3], 79.6, 0.6, z, 0.95, 1.2, 0.5);
  for (let i = 0; i <= 6; i++) { const a = Math.PI * i / 6; EX.add(GEO.box, i === 3 ? 0x8fd8ff : i % 2 ? T_CAP[0] : T_STONE[1], 79.6, 0.6 + Math.sin(a) * 0.62, 22.5 - Math.cos(a) * 1.0, 0.95, 0.42, 0.56, Math.atan2(0.62 * Math.cos(a), 1.0 * Math.sin(a))); }
  const eg = EX.buildChunks(CHUNK); eg.traverse(o => { o.castShadow = false; }); inn.add(eg);
  const glow = new THREE.Mesh(GEO.box, new THREE.MeshBasicMaterial({ color: 0xdff4ff })); glow.position.set(79.95, 0.5, 22.5); glow.scale.set(0.12, 1.0, 1.5);
  const gc = document.createElement('canvas'); gc.width = gc.height = 64;
  const gg = gc.getContext('2d'), gr = gg.createLinearGradient(64, 0, 0, 0); gr.addColorStop(0, 'rgba(200,238,255,0.9)'); gr.addColorStop(1, 'rgba(200,238,255,0)'); gg.fillStyle = gr; gg.fillRect(0, 0, 64, 64);
  const spill = new THREE.Mesh(new THREE.PlaneGeometry(3, 2.2), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(gc), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }));
  spill.rotation.x = -Math.PI / 2; spill.position.set(78.4, 0.03, 22.5);
  inn.add(glow, spill);
  S.scenery = { in: inn, out };
  world.add(inn, out);
}

function buildOutskirtsSur(reg) {   // alrededores de la Costa (sx 0..2, sz 0..2) y de la Fortaleza hundida (sx 0..2, sz 3..6)
  const out = new THREE.Group(), inn = new THREE.Group();
  const regPortals = reg.screens.filter(d => d.portal).map(d => { const r = d.map.findIndex(x => x.includes('O')), c = r < 0 ? -1 : d.map[r].indexOf('O'); return { id: d.id, x: d.sx * SW + c + 0.5, z: d.sz * SH + r + 0.5 }; });
  const SAND = [0xf2dfc0, 0xe8d0a8, 0xf8ebd4, 0xdcc094], FORT_ROCK = [0x162638, 0x1e344c, 0x101c2a, 0x26425e];
  const beachH = (x, z) => 0.3 + 0.18 * Math.sin(x * 0.35 + z * 0.25) + 0.1 * Math.sin(x * 0.9 - z * 0.7);
  const beachC = (x, z, c) => { const b = Math.floor((x * 0.3 + z * 0.25 + Math.sin(x * 0.4)) * 1.4); c.setHex(SAND[((b % 4) + 4) % 4]); };
  const fortH = (x, z) => 1.7 + 0.2 * Math.sin(x * 0.6 + z * 0.7) + 0.12 * Math.sin(x * 1.5 - z * 1.1);
  const fortC = (x, z, c) => { const b = Math.floor((z + 0.6 * Math.sin(x * 0.45)) * 0.9); c.setHex(FORT_ROCK[((b % 4) + 4) % 4]); };
  // Afuera: playa, palmeras y mar alrededor de A1-A9 (salvo sz=3, donde va la Fortaleza)
  for (let sz = -1; sz <= 2; sz++) for (let sx = -1; sx <= 3; sx++) {
    if (reg.screens.some(d => d.sx === sx && d.sz === sz)) continue;
    const B = new Builder(), rnd = rng(9701 + sx * 31 + sz * 137), wx = sx * SW, wz = sz * SH;
    const sea = sx < 0 || sx > 2;
    if (sea) {
      B.add(GEO.box, 0x1f6bb8, SW / 2, -0.05, SH / 2, SW, 0.2, SH);
    } else {
      B.raw(relief(0, 0, SW, SH, 1.0, (x, z) => beachH(wx + x, wz + z), beachC, 2));
      for (let z = 1.5; z < SH; z += 3.5) for (let x = 1.5; x < SW; x += 3.5) {
        const px = x + (rnd() - 0.5) * 1.4, pz = z + (rnd() - 0.5) * 1.4, y = beachH(wx + px, wz + pz);
        if (regPortals.some(t => Math.abs(t.x - (wx + px)) < 4 && Math.abs(t.z - (wz + pz)) < 4)) continue;
        if (rnd() < 0.55) palmera(B, px, pz, 1.6 + rnd() * 0.5, rnd);
        else if (rnd() < 0.85) B.add(GEO.lump, 0x7d8794, px, y + 0.22, pz, 0.4, 0.26, 0.36, rnd() * 3);
      }
    }
    const g = B.buildChunks(CHUNK); g.traverse(o => { o.castShadow = false; }); g.position.set(wx, 0, wz); out.add(g);
  }
  // Fortaleza exterior en sz = 3 (x = 0..60, z = 45..60) con puerta oscura en A8 (x = 30, z = 45)
  const FB = new Builder(), FR = rng(7710), WALL = [0x4f78a0, 0x3f6488, 0x5c89b4];
  FB.add(GEO.box, 0x1f6bb8, 30, -0.05, 52.5, 100, 0.2, 24);
  FB.add(GEO.box, WALL[0], 13.75, 2.2, 52.5, 27.5, 4.4, 14)
    .add(GEO.box, WALL[1], 46.25, 2.2, 52.5, 27.5, 4.4, 14)
    .add(GEO.box, WALL[2], 30, 4.5, 53.5, 56, 2.2, 12)
    .add(GEO.box, 0x020203, 30, 1.25, 45.9, 2.8, 2.5, 2.2)
    .add(GEO.box, T_STONE[2], 30, 0.03, 45.5, 3.0, 0.06, 2.4)
    .add(GEO.box, 0x2f7fe0, 28.2, 1.3, 44.9, 0.7, 2.6, 0.7)
    .add(GEO.box, 0x2f7fe0, 31.8, 1.3, 44.9, 0.7, 2.6, 0.7)
    .add(GEO.box, 0x35bfa6, 30, 2.75, 44.9, 4.4, 0.55, 0.85);
  for (let i = 0; i < 18; i++) FB.add(GEO.lump, 0x35bfa6, 4 + FR() * 52, 0.25, 45.5 + FR() * 12, 0.4 + FR() * 0.3, 0.25, 0.4, FR() * 3);
  const fg = FB.buildChunks(CHUNK); fg.traverse(o => { o.castShadow = false; }); out.add(fg);
  // Adentro de la Fortaleza (sx 0..2, sz 3..6): roca marina alrededor y suelo bajo al sur para no tapar a Pip
  for (let sz = 2; sz <= 7; sz++) for (let sx = -1; sx <= 3; sx++) {
    if (reg.screens.some(d => d.sx === sx && d.sz === sz)) continue;
    const B = new Builder(), rnd = rng(9801 + sx * 17 + sz * 131), wx = sx * SW, wz = sz * SH;
    const low = sz === 7;
    B.raw(relief(0, 0, SW, SH, low ? 1.0 : 0.8, (x, z) => low ? 0.36 + 0.1 * Math.sin((wx + x) * 0.7 + (wz + z) * 0.9) : fortH(wx + x, wz + z), fortC, low ? 0 : 2));
    for (let i = 0; i < 16; i++) { const x = 1 + rnd() * (SW - 2), z = 1 + rnd() * (SH - 2), s = 0.4 + rnd() * 0.45; B.add(GEO.lump, 0x2a5a6a, x, (low ? 0.38 : fortH(wx + x, wz + z)) + s * 0.2, z, s, s * 0.55, s * 0.75, rnd() * 3); }
    const g = B.buildChunks(CHUNK); g.traverse(o => { o.castShadow = false; }); g.position.set(wx, 0, wz); inn.add(g);
  }
  // Arco de salida de H1 (x = 30, z = 45) con brillo marino de la costa
  const EX = new Builder();
  for (const x of [29, 31]) EX.add(GEO.box, T_STONE[3], x, 0.6, 45.4, 0.5, 1.2, 0.95);
  for (let i = 0; i <= 6; i++) { const a = Math.PI * i / 6; EX.add(GEO.box, i === 3 ? 0x2f7fe0 : i % 2 ? T_CAP[0] : T_STONE[1], 30 - Math.cos(a) * 1.0, 0.6 + Math.sin(a) * 0.62, 45.4, 0.56, 0.42, 0.95, 0, 0, Math.atan2(0.62 * Math.cos(a), 1.0 * Math.sin(a))); }
  const eg = EX.buildChunks(CHUNK); eg.traverse(o => { o.castShadow = false; }); inn.add(eg);
  const glow = new THREE.Mesh(GEO.box, new THREE.MeshBasicMaterial({ color: 0xbfeaff })); glow.position.set(30, 0.5, 45.05); glow.scale.set(1.5, 1.0, 0.12);
  const gc = document.createElement('canvas'); gc.width = gc.height = 64;
  const gg = gc.getContext('2d'), gr = gg.createLinearGradient(0, 0, 0, 64); gr.addColorStop(0, 'rgba(170,225,255,0.9)'); gr.addColorStop(1, 'rgba(170,225,255,0)'); gg.fillStyle = gr; gg.fillRect(0, 0, 64, 64);
  const spill = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 3), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(gc), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }));
  spill.rotation.x = -Math.PI / 2; spill.position.set(30, 0.03, 46.6);
  inn.add(glow, spill);
  S.scenery = { in: inn, out };
  world.add(inn, out);
}
