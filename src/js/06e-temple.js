// ============================================================
//  WORLD 5/6: el templo antiguo: muros, columnas, estatuas, braseros y puerta
// ============================================================

// ---- Templo antiguo: solo las pantallas con `temple: true`; todo se fusiona en el Builder de la pantalla, sin luces nuevas ----
const T_STONE = [0xd9a05b, 0xc98f4e, 0xe2b06a, 0xb87f42, 0xd09a58], T_CAP = [0xe8c88a, 0xdcb877, 0xf0d49a], T_DARK = 0x2a2118, T_GOLD = 0xf2c14e, T_TURQ = 0x2ec4b6, T_MOSS = [0x4f9a3f, 0x3f8a3a, 0x62b04a], T_IRON = 0x4a4038, T_BRONZE = 0x9a7436;
const tStone = (rnd) => T_STONE[(rnd() * T_STONE.length) | 0];
function templeWall(B, lx, lz, h, alongX, rnd) {   // muro de sillares: núcleo oscuro que asoma en las juntas, hiladas de junta alternada, algún sillar faltante, filete dorado y lajas de cornisa
  B.add(GEO.box, T_DARK, lx, h / 2, lz, 0.94, h, 0.94);
  const courses = Math.max(1, Math.round(h / 0.5)), ch = h / courses;
  for (let c = 0; c < courses; c++) {
    const split = clamp(0.5 + ((c + (lx | 0)) % 2 ? 0.26 : -0.26) + (rnd() - 0.5) * 0.18, 0.2, 0.8);   // la junta vertical se alterna como en un aparejo
    for (let k = 0; k < 2; k++) {
      if (c > 0 && rnd() < 0.08) continue;   // sillar faltante: queda el hueco oscuro
      const w = k ? 1 - split : split, p = (k ? split + w / 2 : w / 2) - 0.5, y = c * ch + ch / 2, d = 1 + (rnd() - 0.5) * 0.08, bh = ch - 0.04 - (rnd() < 0.2 ? 0.05 : 0);
      if (alongX) B.add(GEO.box, tStone(rnd), lx + p, y, lz, w - 0.04, bh, d); else B.add(GEO.box, tStone(rnd), lx, y, lz + p, d, bh, w - 0.04);
    }
  }
  B.add(GEO.box, T_GOLD, lx, h + 0.005, lz, 1.03, 0.05, 1.03);   // filete dorado bajo la cornisa
  for (let k = 0; k < 2; k++) {   // lajas de cornisa: dos por casilla, con junta y tono propios, para que la cara de arriba no quede lisa
    const cs = (lx | 0) % 2 ? 0.7 : 0.3, w = k ? 1 - cs : cs, p = (k ? cs + w / 2 : w / 2) - 0.5, d = 1.05 + (rnd() - 0.5) * 0.04, c = T_CAP[(rnd() * 3) | 0];
    if (alongX) B.add(GEO.box, c, lx + p, h + 0.08, lz, w - 0.04, 0.1, d); else B.add(GEO.box, c, lx, h + 0.08, lz + p, d, 0.1, w - 0.04);
  }
}
function templeRuin(B, lx, lz, h, rnd) {   // esquina caída: un sillar tumbado sobre la cornisa y cascote al pie, sin salir de la casilla
  B.add(GEO.box, tStone(rnd), lx + (rnd() - 0.5) * 0.3, h + 0.2, lz - 0.05, 0.36, 0.22, 0.32, rnd() * 0.7, 0.25, 0.2);
  B.add(GEO.lump, tStone(rnd), lx + (rnd() - 0.5) * 0.6, h + 0.13, lz + 0.12, 0.13, 0.09, 0.12, rnd() * 3);
}
function templePillar(B, lx, lz, broken, rnd) {   // columna: plinto, basa, fuste estriado con collar dorado y capitel; quebrada y baja si el muro de atrás se cortaba bajo
  B.add(GEO.box, T_CAP[1], lx, 0.08, lz, 0.9, 0.16, 0.9).add(GEO.cyl, T_CAP[0], lx, 0.22, lz, 0.42, 0.12, 0.42);
  if (broken) {
    B.add(GEO.cyl, tStone(rnd), lx, 0.48, lz, 0.36, 0.4, 0.36, rnd() * 3)
      .add(GEO.box, tStone(rnd), lx - 0.13, 0.72, lz + 0.05, 0.3, 0.14, 0.34, 0.4, 0.3, 0.22).add(GEO.box, tStone(rnd), lx + 0.17, 0.7, lz - 0.08, 0.2, 0.1, 0.24, -0.5, -0.2, 0.3);   // corte irregular
    B.add(GEO.cyl, tStone(rnd), lx - 0.22, 0.22, lz + 0.34, 0.22, 0.4, 0.22, 0.5, Math.PI / 2, 0).add(GEO.cyl, tStone(rnd), lx + 0.28, 0.19, lz + 0.33, 0.19, 0.32, 0.19, -0.8, Math.PI / 2, 0);   // tambores caídos
    return;
  }
  const y0 = 0.28, H = 1.15;
  B.add(GEO.cyl, tStone(rnd), lx, y0 + H / 2, lz, 0.33, H, 0.33);
  for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; B.add(GEO.box, tStone(rnd), lx + Math.sin(a) * 0.33, y0 + H / 2, lz + Math.cos(a) * 0.33, 0.1, H - 0.08, 0.05, a); }   // estrías
  B.add(GEO.cyl, T_GOLD, lx, y0 + H + 0.03, lz, 0.38, 0.06, 0.38).add(GEO.cyl, T_CAP[0], lx, y0 + H + 0.12, lz, 0.45, 0.12, 0.45).add(GEO.box, T_CAP[2], lx, y0 + H + 0.23, lz, 0.9, 0.1, 0.9);   // collar, equino y ábaco
  if (rnd() < 0.5) B.add(GEO.lump, T_MOSS[(rnd() * 3) | 0], lx + (rnd() < 0.5 ? -0.36 : 0.36), 0.17, lz + 0.38, 0.16, 0.07, 0.13, rnd() * 3);   // musgo en la base
}
function templeStatue(B, lx, lz, h) {   // guardián en nicho, dentro de la casilla del muro: figura grande y clara sobre fondo oscuro, con espada oscura, para que se lea con el zoom de juego
  const z = lz + 0.3, c = 0xf0d49a, d = 0xb87f42;
  B.add(GEO.box, T_STONE[2], lx, h / 2, lz - 0.17, 1, h, 0.66).add(GEO.box, T_DARK, lx, h / 2 - 0.04, lz + 0.17, 0.76, h - 0.16, 0.04)   // muro retraído y fondo oscuro del nicho
    .add(GEO.box, T_CAP[1], lx - 0.44, h / 2, lz + 0.33, 0.12, h, 0.34).add(GEO.box, T_CAP[1], lx + 0.44, h / 2, lz + 0.33, 0.12, h, 0.34)   // pilastras
    .add(GEO.box, T_CAP[0], lx, h - 0.06, lz + 0.33, 1.0, 0.12, 0.34).add(GEO.box, T_GOLD, lx, h - 0.16, lz + 0.35, 0.92, 0.06, 0.32)   // dintel y filete dorado
    .add(GEO.box, d, lx, 0.2, z, 0.74, 0.4, 0.36).add(GEO.box, T_GOLD, lx, 0.42, z, 0.78, 0.05, 0.38)   // pedestal y su filete
    .add(GEO.cyl, c, lx, 0.86, z, 0.27, 0.86, 0.19).add(GEO.box, c, lx, 1.24, z, 0.66, 0.36, 0.26)   // túnica y pecho
    .add(GEO.box, c, lx - 0.38, 1.14, z + 0.02, 0.16, 0.52, 0.2, 0, 0, 0.15).add(GEO.box, c, lx + 0.38, 1.14, z + 0.02, 0.16, 0.52, 0.2, 0, 0, -0.15)   // brazos
    .add(GEO.sph, c, lx, 1.6, z, 0.21, 0.22, 0.19).add(GEO.box, d, lx, 1.76, z, 0.46, 0.12, 0.34).add(GEO.box, T_GOLD, lx, 1.9, z, 0.1, 0.2, 0.3)   // cabeza, yelmo y cimera
    .add(GEO.sph, T_TURQ, lx - 0.09, 1.62, z + 0.17, 0.06, 0.065, 0.035).add(GEO.sph, T_TURQ, lx + 0.09, 1.62, z + 0.17, 0.06, 0.065, 0.035)   // ojos
    .add(GEO.box, T_IRON, lx, 0.86, z + 0.2, 0.1, 1.0, 0.05).add(GEO.box, T_GOLD, lx, 1.36, z + 0.2, 0.4, 0.08, 0.07);   // espada oscura hacia abajo, con guarda dorada
}
function templeRelief(B, lx, lz, round, y) {   // relieve tallado en la cara sur del muro norte, con oro y turquesa: sobresale 5 cm, no tapa a nadie
  const z = lz + 0.5;
  B.add(GEO.box, T_CAP[1], lx, y, z + 0.005, 0.8, 0.8, 0.03);
  if (round) B.add(GEO.tor, T_GOLD, lx, y, z + 0.03, 0.27, 0.27, 0.07).add(GEO.sph, T_TURQ, lx, y, z + 0.02, 0.14, 0.14, 0.04);
  else for (let i = 0; i < 4; i++) B.add(GEO.box, i % 3 ? T_TURQ : T_GOLD, lx + (i % 2 ? 0.19 : -0.19), y - 0.19 + (i >> 1) * 0.38, z + 0.03, 0.25, 0.25, 0.04, Math.PI / 4);
}
function templeVines(B, x, y, z, alongX, rnd) {   // pocas pero grandes: raíces y enredaderas que cuelgan del muro
  for (let i = 0; i < 4; i++) {
    const len = 0.9 + rnd() * 0.7, o = (i - 1.5) * 0.24 + (rnd() - 0.5) * 0.1, root = i % 2 === 0, c = root ? 0x6b4a2e : 0x3f8a3a, t = (rnd() - 0.5) * 0.3, w = root ? 0.14 : 0.09, lf = root ? 0x5a3d26 : T_MOSS[i % 3];
    if (alongX) B.add(GEO.box, c, x + o, y - len / 2, z, w, len, 0.08, 0, 0, t).add(GEO.lump, lf, x + o + 0.09, y - len * (0.35 + rnd() * 0.5), z + 0.04, 0.15, 0.11, 0.08);
    else B.add(GEO.box, c, x, y - len / 2, z + o, 0.08, len, w, 0, t, 0).add(GEO.lump, lf, x + 0.04, y - len * (0.35 + rnd() * 0.5), z + o + 0.09, 0.08, 0.11, 0.15);
  }
}
const FLAME_GEO = new Builder().add(GEO.cone, 0xff5a14, 0, 0.5, 0, 0.5, 1, 0.5).add(GEO.cone, 0xff9a2b, 0.12, 0.38, 0.06, 0.3, 0.78, 0.3).add(GEO.cone, 0xffc94a, -0.1, 0.3, -0.05, 0.26, 0.62, 0.26).add(GEO.cone, 0xff8a22, 0.02, 0.34, 0.13, 0.24, 0.7, 0.24).geometry();
const FLAME_MAT = new THREE.MeshBasicMaterial({ vertexColors: true });
function templeBrazier(B, scr, lx, lz, h) {   // brasero de pie en un nicho del muro: pie, vástago, cuenco grande con brasas, dos llamas que laten y resplandor aditivo en el piso
  const z = lz + 0.28;
  B.add(GEO.box, T_STONE[2], lx, h / 2, lz - 0.17, 1, h, 0.66).add(GEO.box, T_DARK, lx, h / 2, lz + 0.17, 0.66, h - 0.16, 0.04)   // nicho
    .add(GEO.cyl, T_IRON, lx, 0.05, z, 0.27, 0.1, 0.27).add(GEO.cyl, T_IRON, lx, 0.5, z, 0.07, 0.82, 0.07).add(GEO.cyl, T_IRON, lx, 0.52, z, 0.13, 0.07, 0.13)   // pie, vástago y nudo
    .add(GEO.cyl, T_BRONZE, lx, 1.0, z, 0.31, 0.2, 0.31).add(GEO.tor, T_GOLD, lx, 1.1, z, 0.31, 0.31, 0.2, 0, Math.PI / 2).add(GEO.sph, 0xff6a1a, lx, 1.1, z, 0.27, 0.08, 0.27);   // cuenco, aro y brasas
  const f = new THREE.Mesh(FLAME_GEO, FLAME_MAT), f2 = new THREE.Mesh(FLAME_GEO, FLAME_MAT);
  f.position.set(lx, 1.1, z); f.scale.set(1.0, 0.95, 1.0);
  f2.position.set(lx, 1.12, z); f2.scale.set(0.6, 0.78, 0.6); f2.rotation.y = 2;
  const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: GLOW_TEX, color: 0xff8a2a, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true }));
  glow.position.set(lx, 1.55, z + 0.12); glow.scale.setScalar(3.4);
  const pool = new THREE.Mesh(GEO.plane, POOL_MAT);   // luz cálida derramada sobre el piso: plano aditivo, ninguna luz real
  pool.rotation.x = -Math.PI / 2; pool.position.set(lx, 0.03, lz + 2.4); pool.scale.set(6.5, 6.5, 1);
  scr.group.add(f, f2, glow, pool);
  scr.torches.push({ f, f2, glow, sy: 0.95, sy2: 0.78, gs: 3.4 });
}
function makeTempleDoor() {   // la puerta de siempre, en piedra del templo: hoja de arenisca, herrajes dorados y placa turquesa
  return piece(partGeo('door-temple', () => new Builder()
    .add(GEO.box, 0xb87f42, 0, 0.7, 0, 0.96, 1.4, 0.2)
    .add(GEO.box, 0x7a5a34, 0, 1.1, 0.01, 0.98, 0.1, 0.22).add(GEO.box, 0x7a5a34, 0, 0.35, 0.01, 0.98, 0.1, 0.22)
    .add(GEO.sph, T_GOLD, -0.38, 1.1, 0.12, 0.045).add(GEO.sph, T_GOLD, 0.38, 1.1, 0.12, 0.045).add(GEO.sph, T_GOLD, -0.38, 0.35, 0.12, 0.045).add(GEO.sph, T_GOLD, 0.38, 0.35, 0.12, 0.045)
    .add(GEO.box, T_TURQ, 0, 0.72, 0.12, 0.24, 0.28, 0.06).add(GEO.sph, 0x2a2118, 0, 0.75, 0.15, 0.04, 0.055, 0.02)), MAT.static);
}
const POOL_MAT = new THREE.MeshBasicMaterial({ map: GLOW_TEX, color: 0xb0561a, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false });
