// ============================================================
//  WORLD 3/6: la aldea: casas, cercas, fuente, decorados y animales
// ============================================================

const HOUSE_ROOFS = [0xe2553d, 0x3d7fd9, 0x8e5bd0, 0x2f9e6b, 0xd98b2b], HOUSE_WALLS = [0xfff1d0, 0xf3e2c0, 0xe6d3b3, 0xdfe6f0];
function addHouse(B, DB, x, z, w, d, rnd, face, pip = false) {   // footprint of w x d tiles; door and windows on the wall that looks at face, the door in the middle of that wall
  const cx = x + w / 2, cz = z + d / 2, bw = w - 0.2, bd = d - 0.4, fz = bd / 2 + 0.01;
  const dz = face ? face.z - cz : 1;
  const a = pip ? 0 : (dz > 0 ? 0 : Math.PI);   // the wall that looks at the plaza: 0 sur (camara), PI norte. La casa de Pip siempre mira al sur
  const fac = (geo, color, ox, y, oz, sx, sy, sz, into = B) => { into.add(geo, color, cx + ox * Math.cos(a) + oz * Math.sin(a), y, cz - ox * Math.sin(a) + oz * Math.cos(a), sx, sy, sz, a); fac.fac = fac; return fac; };
  const roof = pip ? 0x16b5a4 : HOUSE_ROOFS[(rnd() * HOUSE_ROOFS.length) | 0], wall = pip ? 0xfff3d8 : HOUSE_WALLS[(rnd() * HOUSE_WALLS.length) | 0];
  const side = pip ? 1 : (rnd() < 0.5 ? -1 : 1), wx = 0.55;
  B.add(GEO.box, wall, cx, 0.7, cz, bw, 1.4, bd).add(GEO.pyr, roof, cx, 1.95, cz, bw * 0.9, 1.1, bd * 0.846);
  fac(GEO.box, pip ? 0x7a4a21 : 0x8a5a2b, 0, 0.42, fz, 0.5, 0.84, 0.06, DB).fac(GEO.box, pip ? 0xffe8a3 : 0x8fd3ff, wx, 0.9, fz, 0.34, 0.34, 0.05).fac(GEO.box, pip ? 0xffe8a3 : 0x8fd3ff, -0.55, 0.9, fz, 0.34, 0.34, 0.05);
  B.add(GEO.box, 0xb5533c, cx + side * (bw / 2 - 0.4), 2.05, cz - bd * 0.27, 0.3, 0.7, 0.3);
  if (pip) {   // picaporte dorado, felpudo y jardinera fija en la casa de Pip (sin consumir rnd)
    fac(GEO.sph, 0xffd23c, 0.14, 0.42, fz + 0.04, 0.045, 0.045, 0.045, DB);
    DB.add(GEO.box, 0x9a6b3c, cx, 0.015, cz + bd / 2 + 0.26, 0.72, 0.03, 0.44);
    fac(GEO.box, 0x8a5a2b, wx, 0.68, fz + 0.06, 0.42, 0.1, 0.12).fac(GEO.sph, 0xff6b9d, wx - 0.12, 0.76, fz + 0.08, 0.07).fac(GEO.sph, 0xffd23c, wx + 0.02, 0.77, fz + 0.08, 0.07).fac(GEO.sph, 0xffffff, wx + 0.14, 0.76, fz + 0.08, 0.07);
  } else {
    if (rnd() < 0.6) fac(GEO.box, 0x8a5a2b, wx, 0.68, fz + 0.06, 0.42, 0.1, 0.12).fac(GEO.sph, 0xff6b9d, wx - 0.12, 0.76, fz + 0.08, 0.07).fac(GEO.sph, 0xffd23c, wx + 0.02, 0.77, fz + 0.08, 0.07).fac(GEO.sph, 0xffffff, wx + 0.14, 0.76, fz + 0.08, 0.07);
    if (rnd() < 0.5) B.add(GEO.cyl, 0x8a5a2b, cx - side * (bw / 2 - 0.25), 0.25, cz + fz - 0.15, 0.17, 0.5, 0.17).add(GEO.tor, 0x4a4f63, cx - side * (bw / 2 - 0.25), 0.36, cz + fz - 0.15, 0.17, 0.17, 0.12, 0, Math.PI / 2);
    if (rnd() < 0.5) for (const [dx, dy] of [[-0.09, 0.09], [0.09, 0.09], [0, 0.24]]) B.add(GEO.cyl, 0x9a6b3c, cx + side * (bw / 2 - 0.2) + dx, dy, cz, 0.09, 0.5, 0.09, 0, Math.PI / 2);   // woodpile against the side wall
  }
  return { x: cx + side * (bw / 2 - 0.4), y: 2.45, z: cz - bd * 0.27,   // chimney top, for the smoke
    box: { x0: cx - bw / 2, x1: cx + bw / 2, z0: cz - bd / 2, z1: cz + bd / 2, y1: 2.5 },   // what can hide Pip from the camera
    fx: Math.floor(cx), fz: a === 0 ? z + d : z - 1,   // the tile in front of the door
    door: { x: cx + fz * Math.sin(a), z: cz + fz * Math.cos(a), wall: a === 0 ? 'sur' : 'norte' } };
}
// Houses: like the rest of the scenery, but with a see-through window when a house stands between the camera and Pip: a cylinder around the line camera→Pip,
// cut with a dithered edge, so it costs a few instructions in the house material and no extra pass or target. Nothing behind Pip is touched.
const HOUSE_U = { uPip: { value: new THREE.Vector3() }, uRad: { value: 0 } };
const HOUSE_MAT = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.5, envMapIntensity: 0.5 });
HOUSE_MAT.onBeforeCompile = (sh) => {
  sh.uniforms.uPip = HOUSE_U.uPip; sh.uniforms.uRad = HOUSE_U.uRad;
  sh.vertexShader = 'varying vec3 vHW;\n' + sh.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\n vHW = (modelMatrix * vec4(transformed, 1.0)).xyz;');
  sh.fragmentShader = 'uniform vec3 uPip; uniform float uRad; varying vec3 vHW;\n' + sh.fragmentShader.replace('#include <clipping_planes_fragment>', `#include <clipping_planes_fragment>
    if (uRad > 0.01) {
      vec3 ax = uPip - cameraPosition; float t = dot(vHW - cameraPosition, ax) / dot(ax, ax);
      if (t > 0.0 && t < 1.0) {
        float k = smoothstep(0.7, 1.0, length(vHW - cameraPosition - ax * t) / uRad);
        if (fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715)))) > k) discard;
      }
    }`);
};
// Does the segment c→p go through the box? (slab test; only used to decide whether the window has to open)
function segHitsBox(c, p, b) {
  let t0 = 0, t1 = 1;
  for (const [o, dl, lo, hi] of [[c.x, p.x - c.x, b.x0, b.x1], [c.y, p.y - c.y, 0, b.y1], [c.z, p.z - c.z, b.z0, b.z1]]) {
    if (Math.abs(dl) < 1e-9) { if (o < lo || o > hi) return false; continue; }
    let u = (lo - o) / dl, v = (hi - o) / dl; if (u > v) [u, v] = [v, u];
    t0 = Math.max(t0, u); t1 = Math.min(t1, v); if (t0 > t1) return false;
  }
  return true;
}
function addFence(B, x, z, tile) {
  const lx = x + 0.5, lz = z + 0.5;
  B.add(GEO.box, 0xb9834f, lx, 0.25, lz, 0.14, 0.5, 0.14);
  for (const [dx, dz] of [[1, 0], [0, 1]]) if (tile(x + dx, z + dz) === 'f')
    B.add(GEO.box, 0xd9a066, lx + dx * 0.5, 0.36, lz + dz * 0.5, dx ? 1 : 0.07, 0.07, dz ? 1 : 0.07).add(GEO.box, 0xd9a066, lx + dx * 0.5, 0.18, lz + dz * 0.5, dx ? 1 : 0.07, 0.07, dz ? 1 : 0.07);
}
// The village fountain: one merged piece for the whole block of u tiles, centred on the corner they share. Round plinth and basin with a stone rim,
// water in the bottom, a pillar with a bowl and the nozzle, and two stones at the corners of the block. The jet and its drops are loose meshes (animateFountain).
const JET_MAT = mat(0xeaf9ff);   // jet and drops of the fountain: one material, shared geometry
function fountainGeo() {
  return partGeo('fountain', () => {
    const B = new Builder();
    B.add(GEO.cyl, 0xa9aeb8, 0, 0.04, 0, 0.98, 0.08, 0.98).add(GEO.cyl, 0xb8bcc8, 0, 0.17, 0, 0.8, 0.26, 0.8)
      .add(GEO.tor, 0xd5d9e2, 0, 0.34, 0, 0.72, 0.72, 0.62, 0, Math.PI / 2).add(GEO.cyl, 0x3d8fd1, 0, 0.32, 0, 0.6, 0.02, 0.6)
      .add(GEO.cyl, 0xc9cdd6, 0, 0.6, 0, 0.15, 0.62, 0.15).add(GEO.cyl, 0xd5d9e2, 0, 0.95, 0, 0.4, 0.09, 0.4)
      .add(GEO.cyl, 0x6fdcf5, 0, 1.0, 0, 0.33, 0.02, 0.33).add(GEO.sph, 0x8fd3ff, 0, 1.08, 0, 0.13)
      .add(GEO.lump, 0x8a847c, 0.82, 0.08, 0.8, 0.2, 0.14, 0.18, 0.7).add(GEO.lump, 0x7d7770, -0.8, 0.07, -0.82, 0.17, 0.12, 0.2, 2.1);
    return B;
  });
}
function addRock(B, x, z, rnd, moss) {
  const s = 0.8 + rnd() * 0.45;
  B.add(GEO.sph, 0x9aa0aa, x, 0.22 * s, z, 0.42 * s, 0.3 * s, 0.4 * s).add(GEO.sph, 0x868c97, x + 0.22 * s, 0.14 * s, z + 0.18 * s, 0.2 * s, 0.16 * s, 0.2 * s);
  if (moss && rnd() < 0.6) B.add(GEO.sph, 0x6fae5a, x, 0.36 * s, z, 0.26 * s, 0.12 * s, 0.24 * s);
  if (rnd() < 0.5) B.add(GEO.sph, 0x7d838e, x - 0.26 * s, 0.1 * s, z - 0.2 * s, 0.16 * s, 0.13 * s, 0.16 * s);
}
function addWell(B, x, z) {
  B.add(GEO.cyl, 0xb8bcc8, x, 0.3, z, 0.45, 0.6, 0.45).add(GEO.cyl, 0x3d8fd1, x, 0.61, z, 0.36, 0.02, 0.36)
    .add(GEO.cyl, 0x8a5a2b, x - 0.4, 0.85, z, 0.05, 1.1, 0.05).add(GEO.cyl, 0x8a5a2b, x + 0.4, 0.85, z, 0.05, 1.1, 0.05).add(GEO.pyr, 0xb5533c, x, 1.55, z, 0.7, 0.4, 0.7);
}
function addCrates(B, x, z, rnd) {
  B.add(GEO.box, 0xb9834f, x - 0.12, 0.25, z - 0.08, 0.5, 0.5, 0.5, rnd() * 0.6).add(GEO.box, 0xa06d3c, x + 0.28, 0.2, z + 0.2, 0.4, 0.4, 0.4, rnd() * 0.6);
  if (rnd() < 0.6) B.add(GEO.cyl, 0x8a5a2b, x + 0.2, 0.72, z - 0.1, 0.2, 0.45, 0.2).add(GEO.tor, 0x4a4f63, x + 0.2, 0.8, z - 0.1, 0.2, 0.2, 0.12, 0, Math.PI / 2);
}
function addLamp(B, x, z) {
  B.add(GEO.cyl, 0x4a4f63, x, 0.7, z, 0.06, 1.4, 0.06).add(GEO.sph, 0xcfe0ea, x, 1.5, z, 0.16).add(GEO.cyl, 0x4a4f63, x, 1.68, z, 0.2, 0.05, 0.2);
}
// Village decorations (screen V): merged into the static scenery like everything else, and solid where they take up room.
// [kind, x, z, quarter turns]: 0 faces south (the camera), 1 east, -1 west. The static pieces come in pairs mirrored about x = 10.
const VILLAGE_DECOR = [
  ['bench', 5.5, 5.5, 1], ['bench', 15.5, 5.5, -1], ['bench', 5.5, 9.5, 1], ['bench', 15.5, 9.5, -1],   // on the grass edge of the plaza, facing the fountain
  ['lamp', 2.5, 5.5, 0], ['lamp', 18.5, 5.5, 0], ['lamp', 2.5, 9.5, 0], ['lamp', 18.5, 9.5, 0],   // flanking the road at both ends of the village
  ['planter', 2.5, 13.05, 0], ['planter', 18.5, 13.05, 0], ['planter', 4.5, 13.05, 0], ['planter', 16.5, 13.05, 0],   // along the south walls of the two southern houses
  ['pot', 2.5, 3.25, 0], ['pot', 8.5, 3.25, 0], ['pot', 16.5, 3.25, 0],   // beside the doors of the northern houses
  ['stall', 15, 3.5, 0],   // market stall north of the plaza, facing it
];
const DECOR_SOLID = { bench: [0.45, 0.2], lamp: [0.14, 0.14], planter: [0.45, 0.18], pot: [0.2, 0.2], stall: [0.95, 0.42] };   // half extents of each piece
function addDecor(B, scr) {
  for (const [kind, x, z, q] of VILLAGE_DECOR) {
    const ry = q * Math.PI / 2, c = Math.cos(ry), s = Math.sin(ry), [w, d] = DECOR_SOLID[kind];
    const at = (geo, color, ox, y, oz, sx, sy = sx, sz = sx, rx = 0) => { B.add(geo, color, x + ox * c + oz * s, y, z - ox * s + oz * c, sx, sy, sz, ry, rx); return { at }; };   // returns something with .at, so the parts can be chained
    scr.props.push({ x: scr.ox + x, z: scr.oz + z, hx: q ? d : w, hz: q ? w : d });
    if (kind === 'lamp') addLamp(B, x, z);   // same farol as the map's own 'l' tiles: no real light
    else if (kind === 'bench') {
      at(GEO.box, 0x9a6b3c, 0, 0.3, 0, 0.9, 0.07, 0.32).at(GEO.box, 0x9a6b3c, 0, 0.5, -0.15, 0.9, 0.24, 0.06);   // seat and back
      for (const ox of [-0.38, 0.38]) at(GEO.box, 0x6b4a2a, ox, 0.15, 0, 0.07, 0.3, 0.3);
    } else if (kind === 'pot') {
      at(GEO.cyl, 0xb5533c, 0, 0.15, 0, 0.17, 0.3, 0.17).at(GEO.tor, 0xc96a4a, 0, 0.3, 0, 0.18, 0.18, 0.12, Math.PI / 2)   // pot and rim
        .at(GEO.sph, 0x37b24d, 0, 0.45, 0, 0.22, 0.19, 0.22).at(GEO.sph, 0xff6b9d, 0.1, 0.57, 0.07, 0.06).at(GEO.sph, 0xffd23c, -0.09, 0.56, 0.08, 0.055);
    } else if (kind === 'planter') {
      at(GEO.box, 0x8a5a2b, 0, 0.17, 0, 0.9, 0.34, 0.34).at(GEO.box, 0x5c3a1e, 0, 0.345, 0, 0.82, 0.02, 0.26);   // box and soil
      for (const [ox, col] of [[-0.28, 0xff6b9d], [0, 0xffffff], [0.28, 0xffd23c]]) at(GEO.sph, 0x37b24d, ox, 0.44, 0, 0.15, 0.12, 0.14).at(GEO.sph, col, ox, 0.56, 0.03, 0.06);
    } else {   // stall: counter with goods, four posts and a striped awning with its front edge raised, so the goods show from the camera
      at(GEO.box, 0x9a6b3c, 0, 0.3, 0, 1.8, 0.6, 0.6).at(GEO.box, 0x6b4a2a, 0, 0.62, 0.28, 1.84, 0.06, 0.1);
      for (const ox of [-0.85, 0.85]) for (const oz of [-0.3, 0.3]) at(GEO.cyl, 0x6b4a2a, ox, 0.8, oz, 0.045, 1.6, 0.045);
      for (let i = 0; i < 6; i++) at(GEO.box, i % 2 ? 0xfff1d6 : 0xe5484d, -0.75 + i * 0.3, 1.58, 0.05, 0.3, 0.06, 1.0, -0.2);
      for (const ox of [-0.5, 0.15]) at(GEO.box, 0xb9834f, ox, 0.63, 0.05, 0.4, 0.06, 0.3);   // trays
      for (const [ox, col] of [[-0.6, 0xff922b], [-0.4, 0xff922b], [-0.5, 0xffa94d], [0.05, 0xe5484d], [0.25, 0xe5484d], [0.62, 0x74c0fc]]) at(GEO.sph, col, ox, 0.7, 0.05, 0.09);
    }
  }
}
// Village animals: [kind, x, z, radius] in tiles of screen V. They stroll inside that circle on plain grass; they are not solid and there is nothing to do with them.
const VILLAGE_ANIMALS = [['chicken', 0.9, 1.0, 1.2], ['chicken', 1.7, 0.5, 0.9], ['chicken', 0.6, 2.3, 0.9], ['cat', 6.5, 12.4, 1.3]];
function addStump(B, x, z, rnd) {
  B.add(GEO.cyl, 0x8a5a2b, x, 0.18, z, 0.3, 0.36, 0.3).add(GEO.cyl, 0xd9a066, x, 0.37, z, 0.26, 0.02, 0.26);
  if (rnd() < 0.5) B.add(GEO.cyl, 0xfff1d6, x + 0.34, 0.05, z + 0.1, 0.04, 0.1, 0.04).add(GEO.sph, 0xe5484d, x + 0.34, 0.1, z + 0.1, 0.1, 0.08, 0.1);   // mushroom
  else B.add(GEO.cyl, 0x8a5a2b, x + 0.3, 0.12, z - 0.2, 0.12, 0.6, 0.12, 0.5, 0, Math.PI / 2);   // fallen log
}
