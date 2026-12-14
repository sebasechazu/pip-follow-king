// ============================================================
//  WORLD 2/6: terreno generico: arboles, acantilado, relieve y suelo
// ============================================================

const GREENS = [0x2f9e44, 0x37b24d, 0x2b8a3e, 0x40c057, 0x2a8f4a, 0x4caf50, 0x57b85a];
function addTree(B, x, z, tall, rnd, hProp) {
  const h = hProp ?? (tall ? 2.0 + rnd() * 0.6 : 1.0 + rnd() * 0.25), w = 0.9 + rnd() * 0.25, kind = (rnd() * 4) | 0;
  const g1 = GREENS[(rnd() * GREENS.length) | 0], g2 = GREENS[(rnd() * GREENS.length) | 0], g3 = GREENS[(rnd() * GREENS.length) | 0];
  B.add(GEO.cyl, 0x8a5a2b, x, h * 0.22, z, 0.13, h * 0.44, 0.13);
  if (kind === 1) {   // pine: stacked cones
    for (let i = 0; i < 3; i++) { const r = (0.62 - i * 0.14) * w; B.add(GEO.cone, i & 1 ? g2 : g1, x, h * (0.5 + i * 0.2), z, r, h * 0.36, r); }
  } else if (kind === 2) {   // low and wide
    B.add(GEO.sph, g1, x, h * 0.55, z, 0.7 * w, h * 0.3, 0.7 * w).add(GEO.sph, g2, x + 0.3, h * 0.62, z - 0.12, 0.45, h * 0.24, 0.45).add(GEO.sph, g3, x - 0.32, h * 0.6, z + 0.14, 0.42, h * 0.22, 0.42);
  } else if (kind === 3) {   // slim, small crown
    B.add(GEO.sph, g1, x, h * 0.72, z, 0.42 * w, h * 0.34, 0.42 * w).add(GEO.sph, g2, x + 0.12, h * 0.92, z - 0.05, 0.26, h * 0.18, 0.26);
  } else {   // round
    B.add(GEO.sph, g1, x, h * 0.6, z, 0.6 * w, h * 0.4, 0.6 * w).add(GEO.sph, g2, x + 0.24, h * 0.82, z - 0.08, 0.4, h * 0.26, 0.4).add(GEO.sph, g3, x - 0.22, h * 0.86, z + 0.06, 0.34, h * 0.22, 0.34);
  }
}
const CLIFF = [0x7a6a58, 0x6b5d4e, 0x857565, 0x5f5346], TURF = [0x4f9e3f, 0x5aa845, 0x479238], STONE = [0x8a847c, 0x7d7770, 0x6f6a66, 0x948d84];
const SUMMIT = [0x3d8a4a, 0x47944e, 0x357f47];   // grass of the hilltop: the forest green, a little darker and cooler
// The crest line of the cliff: broken, and the same function for the cliff tiles and for the hill behind them, so the two always meet.
const cliffTop = (x) => 2.9 + 0.45 * Math.sin(x * 0.83) + 0.3 * Math.sin(x * 2.1 + 1.3) + 0.18 * Math.sin(x * 4.7 + 0.6);
// The face of the cliff as one continuous sheet of rock from x0 to x1: a vertical grid pushed in and out by world position, flat-shaded so the facets read,
// strata that wave along it, a rounded brow of grass on top, rocks stuck on the face and stones fallen at the foot.
function cliffWall(B, x0, x1, wx0, z, mouth = null) {
  const step = 0.5, nx = Math.round((x1 - x0) / step), rows = 5, pos = [], col = [], idx = [], c = new THREE.Color();
  const pt = (i, j) => { const wx = wx0 + i * step, f = j / rows; return [x0 + i * step, cliffTop(wx) * f, z + 0.22 + 0.16 * Math.sin(wx * 1.9 + f * 5.1) + 0.1 * Math.sin(wx * 4.3 - f * 3.7 + 1.3) + (j % 2 ? 0.06 : -0.04)]; };
  let k = 0;
  for (let i = 0; i < nx; i++) for (let j = 0; j < rows; j++) {
    if (mouth) { const cx = wx0 + (i + 0.5) * step, cy = cliffTop(cx) * (j + 0.5) / rows; if (((cx - mouth.x) / mouth.rx) ** 2 + ((cy - 0.1) / mouth.ry) ** 2 < 1) continue; }   // the cave mouth stays open; the arch stones hide the ragged edge
    for (const p of [pt(i, j), pt(i + 1, j), pt(i + 1, j + 1), pt(i, j + 1)]) {   // every facet keeps its own vertices, so the shading comes out flat
      pos.push(p[0], p[1], p[2]);
      const band = Math.floor((p[1] + 0.3 * Math.sin((wx0 + p[0] - x0) * 0.8)) / 0.7);   // strata that wave along the face
      c.setHex(p[1] < 0.45 ? 0x4f4438 : CLIFF[(band % 4 + 4) % 4]); col.push(c.r, c.g, c.b);
    }
    idx.push(k, k + 1, k + 2, k, k + 2, k + 3); k += 4;
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  g.setIndex(idx); g.computeVertexNormals();   // unshared vertices: one normal per facet
  B.raw(g);
  const r = rng(7000 + Math.round(wx0 * 10));
  for (let x = x0; x < x1 - 0.01; x++) {   // one tile of brow, hanging grass, loose stones and a rock on the face per column of the map
    const h = cliffTop(wx0 + x + 0.5 - x0), c2 = (n) => CLIFF[(r() * n) | 0];
    if (mouth && Math.abs(wx0 + x + 0.5 - x0 - mouth.x) < 2.3) continue;
    B.add(GEO.lump, SUMMIT[(r() * 3) | 0], x + 0.5 + (r() - 0.5) * 0.3, h + 0.02, z + 0.02 + (r() - 0.5) * 0.2, 0.62 + r() * 0.18, 0.17 + r() * 0.07, 0.6 + r() * 0.2, r() * 3)
      .add(GEO.lump, SUMMIT[(r() * 3) | 0], x + 0.5 + (r() - 0.5) * 0.6, h + 0.04, z + 0.42 + (r() - 0.5) * 0.2, 0.4 + r() * 0.2, 0.14 + r() * 0.06, 0.32 + r() * 0.14, r() * 3);
    if (r() < 0.5) B.add(GEO.pyr, TURF[(r() * 3) | 0], x + 0.5 + (r() - 0.5) * 0.7, h + 0.2, z + 0.36, 0.09, 0.4, 0.09, r() * 3, 0.5);
    if (r() < 0.55) B.add(GEO.lump, c2(4), x + 0.5 + (r() - 0.5) * 0.7, 0.16, z + 0.5, 0.3 + r() * 0.16, 0.22, 0.26 + r() * 0.1, r() * 3);
    if (r() < 0.3) B.add(GEO.lump, c2(4), x + 0.5 + (r() - 0.5) * 0.6, h * (0.4 + r() * 0.35), z + 0.4, 0.42 + r() * 0.25, 0.3, 0.24, r() * 3);
  }
}
// Ground as one vertex-coloured grid: height and colour are functions of the world point, so it reads as relief and not as plates.
function relief(x0, z0, x1, z1, step, hFn, cFn, skirt = 0, gap = () => false) {
  const nx = Math.round((x1 - x0) / step), nz = Math.round((z1 - z0) / step), W = nx + 1, n = W * (nz + 1) + (skirt === 2 ? 2 * W + 2 * (nz + 1) : skirt ? W : 0);
  const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), col = new Float32Array(n * 3), idx = [], c = new THREE.Color(), e = 0.2;
  let k = 0;
  for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++, k++) {
    const x = x0 + i * step, z = z0 + j * step, dx = (hFn(x + e, z) - hFn(x - e, z)) / (2 * e), dz = (hFn(x, z + e) - hFn(x, z - e)) / (2 * e), l = Math.hypot(dx, 1, dz);
    const edge = skirt && (j === nz || (skirt === 2 && (i === 0 || i === nx || j === 0)));   // the border takes the rock colour, so the skirt below it does not fade from grass
    pos.set([x, hFn(x, z), z], k * 3); nor.set([-dx / l, 1 / l, -dz / l], k * 3); cFn(x, z, c, edge ? 9 : Math.hypot(dx, dz)); col.set([c.r, c.g, c.b], k * 3);
  }
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const a = j * W + i, b = a + 1, d = a + W; idx.push(a, d, b, b, d, d + 1); }
  if (skirt) {   // the border (1: the south edge, 2: the four) also goes down to the ground, so no edge ever shows the void
    const edges = [[...Array(W)].map((_, i) => nz * W + i), [...Array(nz + 1)].map((_, j) => (nz - j) * W + nx), [...Array(W)].map((_, i) => W - 1 - i), [...Array(nz + 1)].map((_, j) => j * W)], nrm = [[0, 0, 1], [1, 0, 0], [0, 0, -1], [-1, 0, 0]];
    for (let e2 = 0; e2 < (skirt === 2 ? 4 : 1); e2++) {
      const base = k;
      for (const t of edges[e2]) { const x = pos[t * 3], z = pos[t * 3 + 2]; pos.set([x, 0, z], k * 3); nor.set(nrm[e2], k * 3); cFn(x, z, c, 9); col.set([c.r, c.g, c.b], k * 3); k++; }
      for (let i = 0; i < edges[e2].length - 1; i++) { const a = edges[e2][i]; if (!gap(pos[a * 3] + step / 2)) idx.push(a, base + i, edges[e2][i + 1], edges[e2][i + 1], base + i, base + i + 1); }
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  g.setIndex(idx);
  return g;
}
// How much of the village grass colour a world point takes: 1 inside the village, fading out over a few tiles into the forest.
const villageMix = (gx, gz, v) => { const d = Math.max(v.sx * SW - gx, gx - (v.sx + 1) * SW, v.sz * SH - gz, gz - (v.sz + 1) * SH, 0), k = clamp(1 - d / 7, 0, 1); return k * k * (3 - 2 * k); };
function makeFloor(scr) {
  const px = 48, cv = document.createElement('canvas'); cv.width = SW * px; cv.height = SH * px;
  const g = cv.getContext('2d'), rnd = rng(4242 + scr.idx * 31), dun = isDungeon(scr.kind), pir = scr.kind === 'piramide', cast = scr.kind === 'castillo', fort = scr.kind === 'fortaleza';
  const at = (x, z) => (x < 0 || z < 0 || x >= SW || z >= SH) ? '#' : scr.map[z][x];
  const blob = (x, y, w, h, r) => { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); g.fill(); };
  const drawIceTiles = () => {
    for (let z = 0; z < SH; z++) for (let x = 0; x < SW; x++) {
      if (scr.map[z][x] !== '_') continue;
      const x0 = x * px, y0 = z * px;
      g.fillStyle = '#5bb0dc'; g.fillRect(x0, y0, px, px);
      g.fillStyle = '#9fe2ff'; g.fillRect(x0 + 2, y0 + 2, px - 4, px - 4);
      g.fillStyle = 'rgba(255,255,255,0.42)';
      g.beginPath(); g.moveTo(x0 + 6, y0 + px - 8); g.lineTo(x0 + px - 8, y0 + 6); g.lineTo(x0 + px - 3, y0 + 11); g.lineTo(x0 + 11, y0 + px - 3); g.closePath(); g.fill();
    }
  };
  if (dun) {   // losas grandes de templo / pirámide / castillo: aparejo alternado, medallón, greca perimetral, grietas y musgo, arena o escarcha en juntas; las salas de jefe van despejadas
    const boss = !!scr.bossKind, solidAt = (x, z) => SOLID_CH.has(at(Math.floor(x), Math.floor(z))), plateAt = (x, z) => 'SRXBGck'.includes(at(Math.floor(x), Math.floor(z)));
    g.fillStyle = pir ? '#2e2012' : cast ? '#1b2b3d' : fort ? '#132436' : '#241c16'; g.fillRect(0, 0, cv.width, cv.height);
    const W = px * 2, slabs = [];
    for (let r = 0; r < SH; r++) for (let c = -1; c <= SW / 2; c++) {
      const x0 = c * W + (r % 2) * W / 2, sh = (pir ? 104 : cast ? 88 : fort ? 78 : 84) + rnd() * 22, w = (rnd() - 0.5) * 8;
      g.fillStyle = pir ? 'rgb(' + (sh + 28 + w) + ',' + (sh + 6 + w) + ',' + (sh - 28 + w) + ')'
        : cast ? 'rgb(' + (sh - 16 + w) + ',' + (sh + 2 + w) + ',' + (sh + 28 + w) + ')'
        : fort ? 'rgb(' + (sh - 22 + w) + ',' + (sh + 8 + w) + ',' + (sh + 26 + w) + ')'
        : 'rgb(' + (sh + 14 + w) + ',' + (sh + 2 + w) + ',' + (sh - 12 + w) + ')';
      blob(x0 + 3, r * px + 3, W - 6, px - 6, 4);
      g.fillStyle = (cast || fort) ? 'rgba(215,242,255,0.1)' : 'rgba(255,250,235,0.07)'; blob(x0 + 5, r * px + 5, W - 10, 6, 3);   // canto superior iluminado
      slabs.push([x0 + 3, r * px + 3, W - 6, px - 6]);
    }
    const med = (cx, cy, R, kind) => {   // medallón incrustado: oro y turquesa (o ámbar en pirámide, celeste en castillo, agua en fortaleza), plano
      const acc = pir ? 'rgba(235,138,44,0.58)' : cast ? 'rgba(143,216,255,0.62)' : fort ? 'rgba(53,191,166,0.62)' : 'rgba(46,170,160,0.55)';
      g.save(); g.translate(cx, cy);
      g.fillStyle = cast ? 'rgba(22,36,52,0.75)' : 'rgba(40,30,22,0.7)'; g.beginPath(); g.arc(0, 0, R, 0, TAU); g.fill();
      g.strokeStyle = cast ? 'rgba(180,220,245,0.6)' : 'rgba(206,160,60,0.6)'; g.lineWidth = 4; g.beginPath(); g.arc(0, 0, R - 5, 0, TAU); g.stroke();
      g.strokeStyle = acc; g.lineWidth = 3; g.beginPath(); g.arc(0, 0, R * 0.74, 0, TAU); g.stroke();
      if (kind === 0) for (let i = 0; i < 12; i++) { g.save(); g.rotate(i / 12 * TAU); g.fillStyle = i % 2 ? (cast ? 'rgba(190,230,255,0.55)' : 'rgba(206,160,60,0.55)') : acc; g.beginPath(); g.moveTo(0, -R * 0.7); g.lineTo(R * 0.1, -R * 0.42); g.lineTo(-R * 0.1, -R * 0.42); g.closePath(); g.fill(); g.restore(); }
      else if (kind === 1) for (let i = 0; i < 8; i++) { g.save(); g.rotate(i / 8 * TAU); g.fillStyle = cast ? 'rgba(190,230,255,0.5)' : 'rgba(206,160,60,0.5)'; g.fillRect(-R * 0.09, -R * 0.68, R * 0.18, R * 0.26); g.restore(); }
      else { g.strokeStyle = cast ? 'rgba(190,230,255,0.5)' : 'rgba(206,160,60,0.5)'; g.lineWidth = 3; g.strokeRect(-R * 0.45, -R * 0.45, R * 0.9, R * 0.9); g.save(); g.rotate(Math.PI / 4); g.strokeStyle = acc; g.strokeRect(-R * 0.45, -R * 0.45, R * 0.9, R * 0.9); g.restore(); }
      g.fillStyle = cast ? 'rgba(190,230,255,0.6)' : 'rgba(206,160,60,0.6)'; g.beginPath(); g.arc(0, 0, R * 0.26, 0, TAU); g.fill();
      g.strokeStyle = 'rgba(40,30,22,0.8)'; g.lineWidth = 3; g.beginPath(); g.arc(0, 0, R * 0.15, 0, TAU); g.stroke();
      g.restore();
    };
    if (!boss) {   // uno o dos medallones por sala, en un claro del piso y lejos de placas, bloques, cofres y llave
      const placed = [];
      for (let tries = 0, n = 1 + (rnd() < 0.45 ? 1 : 0); tries < 80 && n > 0; tries++) {
        const cx = 3 + rnd() * (SW - 6), cz = 3 + rnd() * (SH - 6), R = (1.5 + rnd() * 0.7) * px;
        let ok = placed.every(p => Math.hypot(p[0] - cx, p[1] - cz) * px > p[2] + R + 20);
        for (let i = 0; i < 24 && ok; i++) { const a = i / 24 * TAU, d = (i % 2 ? R + 10 : R * 0.5) / px, x = cx + Math.cos(a) * d, z = cz + Math.sin(a) * d; if (solidAt(x, z) || plateAt(x, z)) ok = false; }
        if (!ok) continue;
        med(cx * px, cz * px, R, (rnd() * 3) | 0); placed.push([cx, cz, R]); n--;
      }
    }
    g.strokeStyle = (cast || fort) ? 'rgba(160,215,245,0.8)' : 'rgba(214,170,60,0.85)'; g.lineWidth = 3;   // greca perimetral: dos líneas y dientes alternados
    g.strokeRect(1.3 * px, 1.3 * px, 17.4 * px, 12.4 * px); g.strokeRect(1.3 * px + 16, 1.3 * px + 16, 17.4 * px - 32, 12.4 * px - 32);
    g.fillStyle = pir ? 'rgba(225,132,44,0.85)' : cast ? 'rgba(120,205,248,0.85)' : fort ? 'rgba(53,191,166,0.85)' : 'rgba(46,196,182,0.85)';
    for (let x = 1.3 * px + 22; x < 18.7 * px - 30; x += 30) { g.fillRect(x, 1.3 * px + 5, 15, 6); g.fillRect(x, 13.7 * px - 11, 15, 6); }
    for (let y = 1.3 * px + 22; y < 13.7 * px - 30; y += 30) { g.fillRect(1.3 * px + 5, y, 6, 15); g.fillRect(18.7 * px - 11, y, 6, 15); }
    for (let i = 0; i < (boss ? 20 : 90); i++) {   // grietas
      const cx = rnd() * cv.width, cz = rnd() * cv.height;
      g.strokeStyle = 'rgba(18,12,8,0.7)'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(cx, cz);
      for (let k = 0; k < 3; k++) g.lineTo(cx + (rnd() - 0.5) * 60, cz + (rnd() - 0.3) * 50);
      g.stroke();
    }
    if (!boss) {   // musgo en templo, arena dorada en pirámide, escarcha en castillo o algas en fortaleza
      const MOSS = pir ? ['#d4ae6c', '#c9a056', '#e2c282'] : cast ? ['#d6eeff', '#bfe2ff', '#eef8ff'] : fort ? ['#2d9b88', '#35bfa6', '#217568'] : ['#4f9a3f', '#3f8a3a', '#62b04a'];
      const moss = (x, y, r) => { g.fillStyle = pir ? 'rgba(92,66,30,0.45)' : cast ? 'rgba(90,140,180,0.4)' : fort ? 'rgba(16,58,64,0.5)' : 'rgba(28,48,20,0.9)'; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); g.fillStyle = MOSS[(rnd() * 3) | 0]; g.beginPath(); g.arc(x, y, r * 0.8, 0, TAU); g.fill(); };
      const clump = (x, y, n, spread, r0) => { for (let i = 0; i < n; i++) { const a = rnd() * TAU, d = Math.sqrt(rnd()) * spread; moss(x + Math.cos(a) * d, y + Math.sin(a) * d * 0.6, r0 * (0.5 + rnd() * 0.6)); } };
      for (const [x, y, w, h] of slabs) if (rnd() < (pir || cast || fort ? 0.24 : 0.34)) {
        const t = rnd() < 0.5 ? y : y + h, len = 24 + rnd() * 50, sx = x + rnd() * Math.max(1, w - len);
        for (let i = 0; i < 6; i++) clump(sx + rnd() * len, t + (rnd() - 0.5) * 5, 3, 6, 5);
      }
      for (let z = 1; z < SH - 1; z++) for (let x = 1; x < SW - 1; x++) {
        if (SOLID_CH.has(at(x, z))) continue;
        for (const [dx, dz] of [[0, -1], [-1, 0], [1, 0]]) {
          if (!SOLID_CH.has(at(x + dx, z + dz)) || rnd() > 0.45) continue;
          clump((x + 0.5 + dx * 0.4) * px + (dx ? 0 : (rnd() - 0.5) * px * 0.8), (z + 0.5 + dz * 0.4) * px + (dz ? 0 : (rnd() - 0.5) * px * 0.8), 8, 15, 8);
        }
      }
    }
    drawIceTiles();
  } else if (scr.kind === 'selva') {   // selva húmeda: piso continuo en coordenadas de mundo, senderos de tierra húmeda, hojas caídas y orilla de agua
    const P = REGION_PISO.selva;
    g.fillStyle = P.base; g.fillRect(0, 0, cv.width, cv.height);
    const PP = 56, PR = 150;
    for (let cz = Math.floor((scr.oz * px - PR) / PP); cz <= Math.floor((scr.oz * px + cv.height + PR) / PP); cz++)
      for (let cx = Math.floor((scr.ox * px - PR) / PP); cx <= Math.floor((scr.ox * px + cv.width + PR) / PP); cx++) {
        const q = rng(1301 + cx * 7919 + cz * 104729), x = (cx + q()) * PP - scr.ox * px, y = (cz + q()) * PP - scr.oz * px, r = 40 + q() * 110;
        parcheColor(g, x, y, r, q() < 0.5 ? P.claro : P.sombra, 0.22);
      }
    for (let z = 0; z < SH; z++) for (let x = 0; x < SW; x++) {
      if (scr.map[z][x] === ',') { g.fillStyle = rnd() < 0.5 ? '#b58c52' : '#a67e46'; blob(x * px - 5 + rnd() * 4, z * px - 5 + rnd() * 4, px + 10 - rnd() * 4, px + 10 - rnd() * 4, 12); }
    }
    for (let i = 0; i < 1000; i++) {
      const x = rnd() * cv.width, y = rnd() * cv.height, ch = at(Math.floor(x / px), Math.floor(y / px));
      if (ch === ',') { g.fillStyle = rnd() < 0.5 ? 'rgba(92,62,24,0.32)' : 'rgba(220,185,120,0.28)'; g.beginPath(); g.arc(x, y, 1.5 + rnd() * 2.8, 0, TAU); g.fill(); }
      else if (ch === '.') { g.strokeStyle = rnd() < 0.4 ? 'rgba(120,180,85,0.32)' : 'rgba(18,50,18,0.4)'; g.lineWidth = 2; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (rnd() - 0.5) * 5, y - 4 - rnd() * 6); g.stroke(); }
    }
    for (let i = 0; i < 55; i++) {
      const x = rnd() * cv.width, y = rnd() * cv.height;
      if (at(Math.floor(x / px), Math.floor(y / px)) !== '.') continue;
      g.fillStyle = rnd() < 0.5 ? 'rgba(158,116,42,0.48)' : 'rgba(112,80,30,0.42)';
      g.beginPath(); g.ellipse(x, y, 5 + rnd() * 4, 2.5, rnd() * TAU, 0, TAU); g.fill();
    }
    drawShore(g, scr, px);
  } else if (scr.kind === 'desierto') {   // desierto: arena continua en coordenadas de mundo, ondas de duna suaves y sendero ocre compacto
    const P = REGION_PISO.desierto;
    g.fillStyle = P.base; g.fillRect(0, 0, cv.width, cv.height);
    const PP = 56, PR = 150;
    for (let cz = Math.floor((scr.oz * px - PR) / PP); cz <= Math.floor((scr.oz * px + cv.height + PR) / PP); cz++)
      for (let cx = Math.floor((scr.ox * px - PR) / PP); cx <= Math.floor((scr.ox * px + cv.width + PR) / PP); cx++) {
        const q = rng(2101 + cx * 7919 + cz * 104729), x = (cx + q()) * PP - scr.ox * px, y = (cz + q()) * PP - scr.oz * px, r = 40 + q() * 120;
        parcheColor(g, x, y, r, q() < 0.5 ? P.claro : P.sombra, 0.2);
      }
    for (let b = 0; b < 32; b++) {
      const y0 = (b + 0.5) / 32 * cv.height, amp = 7 + (b % 3) * 3, w = 5 + (b % 4) * 2;
      g.strokeStyle = b % 2 ? 'rgba(255,242,208,0.22)' : 'rgba(148,108,58,0.16)'; g.lineWidth = w;
      g.beginPath();
      for (let x = 0; x <= cv.width; x += 12) { const wx = scr.ox + x / px, y = y0 + Math.sin(wx * 0.9 + b * 0.7) * amp; x ? g.lineTo(x, y) : g.moveTo(x, y); }
      g.stroke();
    }
    for (let z = 0; z < SH; z++) for (let x = 0; x < SW; x++) {
      if (scr.map[z][x] === ',') { g.fillStyle = rnd() < 0.5 ? '#b88b4a' : '#ab7e40'; blob(x * px - 5 + rnd() * 4, z * px - 5 + rnd() * 4, px + 10 - rnd() * 4, px + 10 - rnd() * 4, 12); }
    }
    for (let i = 0; i < 1100; i++) {
      const x = rnd() * cv.width, y = rnd() * cv.height, ch = at(Math.floor(x / px), Math.floor(y / px));
      if (ch === ',') { g.fillStyle = rnd() < 0.5 ? 'rgba(92,58,22,0.25)' : 'rgba(246,220,170,0.3)'; g.beginPath(); g.arc(x, y, 1.5 + rnd() * 2.5, 0, TAU); g.fill(); }
      else { g.fillStyle = rnd() < 0.5 ? 'rgba(120,90,50,0.18)' : 'rgba(255,250,225,0.22)'; g.fillRect(x, y, 2, 2); }
    }
    drawShore(g, scr, px);
  } else if (scr.kind === 'nieve') {   // nieve: superficie blanca continua con parches celestes, huellas, sendero gris y parches de hielo
    const P = REGION_PISO.nieve;
    g.fillStyle = P.base; g.fillRect(0, 0, cv.width, cv.height);
    const PP = 56, PR = 150;
    for (let cz = Math.floor((scr.oz * px - PR) / PP); cz <= Math.floor((scr.oz * px + cv.height + PR) / PP); cz++)
      for (let cx = Math.floor((scr.ox * px - PR) / PP); cx <= Math.floor((scr.ox * px + cv.width + PR) / PP); cx++) {
        const q = rng(3101 + cx * 7919 + cz * 104729), x = (cx + q()) * PP - scr.ox * px, y = (cz + q()) * PP - scr.oz * px, r = 40 + q() * 120;
        parcheColor(g, x, y, r, q() < 0.5 ? P.claro : P.sombra, 0.28);
      }
    for (let z = 0; z < SH; z++) for (let x = 0; x < SW; x++) {
      if (scr.map[z][x] === ',') { g.fillStyle = rnd() < 0.5 ? '#9fb0c6' : '#8ea0b8'; blob(x * px - 5 + rnd() * 4, z * px - 5 + rnd() * 4, px + 10 - rnd() * 4, px + 10 - rnd() * 4, 12); }
    }
    for (let i = 0; i < 900; i++) {
      const x = rnd() * cv.width, y = rnd() * cv.height, ch = at(Math.floor(x / px), Math.floor(y / px));
      if (ch === ',') { g.fillStyle = rnd() < 0.5 ? 'rgba(70,88,110,0.28)' : 'rgba(235,245,255,0.32)'; g.beginPath(); g.arc(x, y, 1.5 + rnd() * 2.5, 0, TAU); g.fill(); }
      else if (ch === '.') { g.fillStyle = rnd() < 0.5 ? 'rgba(165,195,230,0.32)' : 'rgba(255,255,255,0.5)'; g.fillRect(x, y, 2, 2); }
    }
    drawIceTiles();
    drawShore(g, scr, px);
  } else if (scr.kind === 'costa') {   // costa: arena clara de playa, manchas suaves, sendero de madera/piedra y orilla del mar
    const P = REGION_PISO.costa;
    g.fillStyle = P.base; g.fillRect(0, 0, cv.width, cv.height);
    const PP = 56, PR = 150;
    for (let cz = Math.floor((scr.oz * px - PR) / PP); cz <= Math.floor((scr.oz * px + cv.height + PR) / PP); cz++)
      for (let cx = Math.floor((scr.ox * px - PR) / PP); cx <= Math.floor((scr.ox * px + cv.width + PR) / PP); cx++) {
        const q = rng(4101 + cx * 7919 + cz * 104729), x = (cx + q()) * PP - scr.ox * px, y = (cz + q()) * PP - scr.oz * px, r = 40 + q() * 120;
        parcheColor(g, x, y, r, q() < 0.5 ? P.claro : P.sombra, 0.22);
      }
    for (let z = 0; z < SH; z++) for (let x = 0; x < SW; x++) {
      if (scr.map[z][x] === ',') { g.fillStyle = rnd() < 0.5 ? '#c6a26d' : '#b8925e'; blob(x * px - 5 + rnd() * 4, z * px - 5 + rnd() * 4, px + 10 - rnd() * 4, px + 10 - rnd() * 4, 12); }
    }
    for (let i = 0; i < 900; i++) {
      const x = rnd() * cv.width, y = rnd() * cv.height, ch = at(Math.floor(x / px), Math.floor(y / px));
      if (ch === ',') { g.fillStyle = rnd() < 0.5 ? 'rgba(92,62,24,0.25)' : 'rgba(255,245,220,0.3)'; g.beginPath(); g.arc(x, y, 1.5 + rnd() * 2.5, 0, TAU); g.fill(); }
      else if (ch === '.') { g.fillStyle = rnd() < 0.5 ? 'rgba(210,175,125,0.25)' : 'rgba(255,252,240,0.35)'; g.fillRect(x, y, 2, 2); }
    }
    drawShore(g, scr, px);
  } else {   // grass: one continuous surface with soft patches, no grid
    // one surface for the whole world, so screens that open into each other show no seam: the colour follows the distance to the village and the patches sit on a world grid
    const low = document.createElement('canvas'); low.width = SW * 4; low.height = SH * 4;
    const lg = low.getContext('2d'), img = lg.createImageData(low.width, low.height), vil = S.screens.find(d => d.kind === 'village');
    for (let j = 0; j < low.height; j++) for (let i = 0; i < low.width; i++) {
      const k = vil ? villageMix(scr.ox + (i + 0.5) / 4, scr.oz + (j + 0.5) / 4, vil) : 0, o = (j * low.width + i) * 4;
      img.data[o] = 95 + 21 * k; img.data[o + 1] = 194 + 16 * k; img.data[o + 2] = 72 + 6 * k; img.data[o + 3] = 255;
    }
    lg.putImageData(img, 0, 0); g.imageSmoothingEnabled = true; g.drawImage(low, 0, 0, cv.width, cv.height);
    const PP = 56, PR = 150, fz = scr.oz - 30;   // the patches stay anchored where the outside sat before the dungeon grew north, so the grass looks the same
    for (let cz = Math.floor((fz * px - PR) / PP); cz <= Math.floor((fz * px + cv.height + PR) / PP); cz++)
      for (let cx = Math.floor((scr.ox * px - PR) / PP); cx <= Math.floor((scr.ox * px + cv.width + PR) / PP); cx++) {
        const q = rng(977 + cx * 7919 + cz * 104729), x = (cx + q()) * PP - scr.ox * px, y = (cz + q()) * PP - fz * px, r = 40 + q() * 110, gr = g.createRadialGradient(x, y, 0, x, y, r);
        gr.addColorStop(0, q() < 0.5 ? 'rgba(255,255,190,0.11)' : 'rgba(10,70,10,0.11)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
        g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2);
      }
    for (let z = 0; z < SH; z++) for (let x = 0; x < SW; x++) {
      const ch = scr.map[z][x];
      if (ch === ',' || ch === 'u' || ch === 'P') { g.fillStyle = rnd() < 0.5 ? '#e2bd7c' : '#dcb674'; blob(x * px - 5 + rnd() * 4, z * px - 5 + rnd() * 4, px + 10 - rnd() * 4, px + 10 - rnd() * 4, 12); }   // dirt path
    }
    for (let i = 0; i < 1100; i++) {   // pebbles on the path, blades on the grass
      const x = rnd() * cv.width, y = rnd() * cv.height, ch = at(Math.floor(x / px), Math.floor(y / px));
      if (ch === ',' || ch === 'u' || ch === 'P') { g.fillStyle = rnd() < 0.5 ? 'rgba(120,80,30,0.28)' : 'rgba(255,240,200,0.32)'; g.beginPath(); g.arc(x, y, 1.5 + rnd() * 3, 0, TAU); g.fill(); }
      else if (ch === '.') { g.strokeStyle = rnd() < 0.5 ? 'rgba(30,110,30,0.35)' : 'rgba(190,255,150,0.3)'; g.lineWidth = 2; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (rnd() - 0.5) * 6, y - 5 - rnd() * 6); g.stroke(); }
    }
    if (scr.kind !== 'village') drawShore(g, scr, px);   // the village fountain has a stone rim and no beach
  }
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(SW, SH), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.85, envMapIntensity: 0.25 }));
  m.rotation.x = -Math.PI / 2; m.position.set(SW / 2, 0, SH / 2); m.receiveShadow = true;
  return m;
}
