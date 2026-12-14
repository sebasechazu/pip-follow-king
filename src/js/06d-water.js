// ============================================================
//  WORLD 4/6: agua y orilla: mascara de tierra, playa, agua, pasto y flores
// ============================================================

const GLOW_TEX = (() => {   // soft radial glow used by the torches
  const c = document.createElement('canvas'); c.width = c.height = 64;
  const g = c.getContext('2d'), gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.35, 'rgba(255,255,255,0.45)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
  return new THREE.CanvasTexture(c);
})();
const PUFF_MAT = new THREE.MeshStandardMaterial({ color: 0xf4f4f4, roughness: 1, transparent: true, opacity: 0.8 });   // chimney smoke
// Land mask of the whole world, blurred: 1 = land, 0 = open water. Sampled in world space, so the shoreline and the depth
// are continuous across tiles and screens, and corners come out rounded.
let LAND = null, LAND_TEX = null;
function landField() {
  if (LAND) return LAND;
  const R = 8, W = GW * R, H = GH * R, a = new Float32Array(W * H).fill(1), b = new Float32Array(W * H), rad = 1;   // 0.25 tiles of blur: the shore stays on the collision edge and only the corners round off
  for (const d of S.region.screens) for (let z = 0; z < SH; z++) for (let x = 0; x < SW; x++) {
    const v = d.map[z][x] === '~' ? 0 : 1, gx = (d.sx * SW + x) * R, gz = (d.sz * SH + z) * R;
    for (let j = 0; j < R; j++) for (let i = 0; i < R; i++) a[(gz + j) * W + gx + i] = v;
  }
  for (let pass = 0; pass < 2; pass++) {   // box blur twice: 0.5 falls exactly on the tile edge, corners round off
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { let s = 0, n = 0; for (let k = -rad; k <= rad; k++) { const xx = x + k; if (xx >= 0 && xx < W) { s += a[y * W + xx]; n++; } } b[y * W + x] = s / n; }
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { let s = 0, n = 0; for (let k = -rad; k <= rad; k++) { const yy = y + k; if (yy >= 0 && yy < H) { s += b[yy * W + x]; n++; } } a[y * W + x] = s / n; }
  }
  return LAND = { R, W, H, a };
}
const sampleField = (f, x, z) => {   // bilinear sample of a world field in tile coordinates
  const fx = clamp(x * f.R - 0.5, 0, f.W - 1.001), fz = clamp(z * f.R - 0.5, 0, f.H - 1.001), x0 = fx | 0, z0 = fz | 0, tx = fx - x0, tz = fz - z0, i = z0 * f.W + x0, a = f.a;
  return (a[i] * (1 - tx) + a[i + 1] * tx) * (1 - tz) + (a[i + f.W] * (1 - tx) + a[i + f.W + 1] * tx) * tz;
};
// Distance in tiles from every point of the world to the water's edge (0 inside the water), measured on the same curve
// the water shader cuts. One field for the whole world, so the beach keeps its width on straights, corners and diagonals
// and continues across screens.
let SHORE = null;
function shoreField() {
  if (SHORE) return SHORE;
  const R = 16, W = GW * R, H = GH * R, a = new Float32Array(W * H), land = landField(), BIG = 1e6;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) a[y * W + x] = sampleField(land, (x + 0.5) / R, (y + 0.5) / R) < 0.5 ? 0 : BIG;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {   // chamfer distance transform, forward then backward
    const i = y * W + x; let v = a[i];
    if (x) v = Math.min(v, a[i - 1] + 1); if (y) v = Math.min(v, a[i - W] + 1);
    if (x && y) v = Math.min(v, a[i - W - 1] + 1.4142); if (x < W - 1 && y) v = Math.min(v, a[i - W + 1] + 1.4142);
    a[i] = v;
  }
  for (let y = H - 1; y >= 0; y--) for (let x = W - 1; x >= 0; x--) {
    const i = y * W + x; let v = a[i];
    if (x < W - 1) v = Math.min(v, a[i + 1] + 1); if (y < H - 1) v = Math.min(v, a[i + W] + 1);
    if (x < W - 1 && y < H - 1) v = Math.min(v, a[i + W + 1] + 1.4142); if (x && y < H - 1) v = Math.min(v, a[i + W - 1] + 1.4142);
    a[i] = v;
  }
  return SHORE = { R, W, H, a };
}
const waterAt = (gx, gz) => { const d = S.region.screens.find(s => gx >= s.sx * SW && gx < (s.sx + 1) * SW && gz >= s.sz * SH && gz < (s.sz + 1) * SH); return !!d && d.map[gz - d.sz * SH][gx - d.sx * SW] === '~'; };
// Beach: sand from the water's edge out to ~0.3 tiles, with a slightly uneven, soft border against the grass.
// The sand never reaches further than 0.4 tiles from the water, so only the tiles that touch water are painted (the rest of the loop is skipped whole).
function drawShore(g, scr, px) {
  const w = SW * px, h = SH * px, tiles = [];
  for (let z = 0; z < SH; z++) for (let x = 0; x < SW; x++) {
    let wet = false;
    for (let dz = -1; dz <= 1 && !wet; dz++) for (let dx = -1; dx <= 1; dx++) if (waterAt(scr.ox + x + dx, scr.oz + z + dz)) { wet = true; break; }
    if (wet) tiles.push(x * px, z * px);
  }
  if (!tiles.length) return;
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const sg = c.getContext('2d'), img = sg.createImageData(w, h), d = img.data, F = shoreField();
  for (let t = 0; t < tiles.length; t += 2) for (let j = tiles[t + 1]; j < tiles[t + 1] + px; j++) for (let i = tiles[t]; i < tiles[t] + px; i++) {
    const x = scr.ox + (i + 0.5) / px, z = scr.oz + (j + 0.5) / px, dist = Math.max(0, sampleField(F, x, z) - 0.5) / F.R;   // tiles from the water's edge
    if (dist > 0.4) continue;
    const o = (j * w + i) * 4, edge = 0.3 + Math.sin(x * 7.3 + z * 5.1) * 0.025 + Math.sin(x * 13.7 - z * 11.3) * 0.015;
    d[o] = 234; d[o + 1] = 217; d[o + 2] = 164; d[o + 3] = 255 * clamp((edge - dist) / 0.05, 0, 1);
  }
  sg.putImageData(img, 0, 0); g.drawImage(c, 0, 0);
}
function landTex() {
  if (LAND_TEX) return LAND_TEX;
  const { W, H, a } = landField();
  const data = new Uint8Array(W * H); for (let i = 0; i < W * H; i++) data[i] = a[i] * 255;
  LAND_TEX = new THREE.DataTexture(data, W, H, THREE.RedFormat, THREE.UnsignedByteType);
  LAND_TEX.magFilter = LAND_TEX.minFilter = THREE.LinearFilter; LAND_TEX.needsUpdate = true;
  return LAND_TEX;
}
const waterMat = (cut) => new THREE.ShaderMaterial({   // cut = 1: ponds, shaped by the land mask; cut = 0: fills its tiles, for the fountain
  uniforms: { uTime: timeU, uA: { value: new THREE.Color(0x1668b8) }, uB: { value: new THREE.Color(0x6fdcf5) }, uF: { value: new THREE.Color(0xffffff) }, uLand: { value: null }, uWorld: { value: new THREE.Vector2(GW, GH) }, uCut: { value: cut } },
  vertexShader: 'varying vec2 vW; void main(){ vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xz; gl_Position = projectionMatrix * viewMatrix * w; }',
  fragmentShader: `
    uniform float uTime; uniform vec3 uA; uniform vec3 uB; uniform vec3 uF; uniform sampler2D uLand; uniform vec2 uWorld; uniform float uCut; varying vec2 vW;
    void main(){
      vec2 p = vW * 1.6;
      float w = (sin(p.x * 1.3 + uTime * 1.2) + sin(p.y * 1.7 - uTime * 0.9) + sin((p.x + p.y) * 0.9 + uTime * 1.6)) / 3.0;
      float w2 = (sin(p.x * 3.7 - uTime * 1.5) + sin(p.y * 4.1 + uTime * 1.1)) / 2.0;
      float n = sin(vW.x * 5.0 + uTime * 0.8) * sin(vW.y * 4.3 - uTime * 0.6) * 0.5 + sin((vW.x + vW.y) * 9.0 + uTime * 1.1) * 0.25;
      float d = (uCut > 0.5 ? 0.5 - texture2D(uLand, vW / uWorld).r : 0.42) + n * 0.04;   // > 0 water; continuous in world space, so there are no tile seams
      if (d < 0.0) discard;
      float depth = smoothstep(0.0, 0.5, d);
      vec3 c = mix(uB, uA, clamp(depth * 0.9 - w * 0.2 - w2 * 0.08, 0.0, 1.0));
      float sp = smoothstep(0.72, 0.98, sin(p.x * 2.3 + uTime * 1.4 + w * 2.0) * sin(p.y * 2.1 - uTime * 1.2 + w * 1.5));   // slow, soft glints
      float foam = (smoothstep(0.16, 0.0, d) + smoothstep(0.09, 0.0, abs(d - 0.3 - w2 * 0.08)) * 0.5) * uCut;   // shore foam and a drifting second line
      gl_FragColor = vec4(mix(mix(c, uF, sp * 0.45), uF, clamp(foam, 0.0, 1.0) * 0.8), 1.0);
    }`,
  side: THREE.DoubleSide,
});
const WATER_MAT = waterMat(1), WATER_FULL_MAT = waterMat(0);
function resetFields() {   // los campos de tierra/agua/orilla son de la región armada: se recalculan al armarla
  LAND = null; SHORE = null;
  if (LAND_TEX) { LAND_TEX.dispose(); LAND_TEX = null; }
  WATER_MAT.uniforms.uLand.value = null; WATER_MAT.uniforms.uWorld.value.set(GW, GH); WATER_FULL_MAT.uniforms.uWorld.value.set(GW, GH);
}
function makeWater(scr, tiles, full) {
  const pos = [], y = 0.06, seen = new Set();
  const quad = (x, z) => {
    const k = x + ',' + z; if (seen.has(k) || x < 0 || z < 0 || x >= SW || z >= SH) return; seen.add(k);
    pos.push(x, y, z, x, y, z + 1, x + 1, y, z + 1, x, y, z, x + 1, y, z + 1, x + 1, y, z);
  };
  for (const [x, z] of tiles) for (let dz = -1; dz <= 1; dz++) for (let dx = -1; dx <= 1; dx++) if (!full || (!dx && !dz)) quad(x + dx, z + dz);   // ponds get one tile of margin: the shader cuts the shore where the mask says, not where the tiles end
  if (!full) WATER_MAT.uniforms.uLand.value = landTex();
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  return new THREE.Mesh(geo, full ? WATER_FULL_MAT : WATER_MAT);
}

const JUNGLE_GRASS_GEO = new Builder().add(GEO.cone, 0x2f7a35, 0, 0.2, 0, 0.055, 0.4, 0.055).add(GEO.cone, 0x3f8a3a, 0.09, 0.16, 0.03, 0.045, 0.32, 0.045, 0, 0, -0.32).add(GEO.cone, 0x256329, -0.08, 0.17, -0.04, 0.045, 0.34, 0.045, 0, 0, 0.3).geometry();
const GRASS_GEO = new Builder().add(GEO.cone, 0x4fb53a, 0, 0.18, 0, 0.05, 0.36, 0.05).add(GEO.cone, 0x66cc4c, 0.08, 0.14, 0.03, 0.04, 0.28, 0.04, 0, 0, -0.3).add(GEO.cone, 0x58bf43, -0.07, 0.15, -0.04, 0.04, 0.3, 0.04, 0, 0, 0.28).geometry();
const GRASS_MAT = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.7, envMapIntensity: 0.3 });
GRASS_MAT.onBeforeCompile = (sh) => {   // sway each tuft in the vertex shader; the root stays put
  sh.uniforms.uTime = timeU;
  sh.vertexShader = 'uniform float uTime;\n' + sh.vertexShader.replace('#include <begin_vertex>',
    '#include <begin_vertex>\n float ph = instanceMatrix[3].x * 1.7 + instanceMatrix[3].z * 2.3;\n float sw = sin(uTime * 2.4 + ph) * 0.2 * position.y;\n transformed.x += sw; transformed.z += sw * 0.5;');
};
function chunked(list, size, make) {   // one instanced mesh per block of tiles, so the culling drops what the camera cannot see
  const cells = new Map();
  for (const it of list) { const k = Math.floor(it[0] / size) + ',' + Math.floor(it[1] / size); if (!cells.has(k)) cells.set(k, []); cells.get(k).push(it); }
  const grp = new THREE.Group();
  for (const l of cells.values()) { const m = make(l); m.computeBoundingSphere(); grp.add(m); }
  return grp;
}
function makeGrass(list, geo = GRASS_GEO) {
  const m = new THREE.InstancedMesh(geo, GRASS_MAT, list.length), d = new THREE.Object3D();
  list.forEach(([x, z, s, r], i) => { d.position.set(x, 0, z); d.rotation.y = r; d.scale.setScalar(s); d.updateMatrix(); m.setMatrixAt(i, d.matrix); });
  m.receiveShadow = true; m.computeBoundingSphere();
  return m;
}
const makeJungleGrass = (list) => makeGrass(list, JUNGLE_GRASS_GEO);
const FLOWER_GEO = new Builder().add(GEO.sph, 0xffffff, 0, 0.1, 0, 0.085, 0.06, 0.085).add(GEO.sph, 0x7a4a21, 0, 0.14, 0, 0.04).geometry();
const FLOWER_MAT = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.4 });
const plateBase = () => piece(partGeo('plateBase', () => new Builder().add(GEO.cyl, 0x2a2118, 0, 0.025, 0, 0.47, 0.05, 0.47).add(GEO.tor, 0xf5c542, 0, 0.06, 0, 0.42, 0.42, 0.12, 0, Math.PI / 2)), MAT.static);   // stone ring under a floor switch, shared by both kinds
FLOWER_MAT.onBeforeCompile = (sh) => {   // flowers nod in the wind, like the grass
  sh.uniforms.uTime = timeU;
  sh.vertexShader = 'uniform float uTime;\n' + sh.vertexShader.replace('#include <begin_vertex>',
    '#include <begin_vertex>\n float ph = instanceMatrix[3].x * 2.1 + instanceMatrix[3].z * 1.3;\n float sw = sin(uTime * 2.0 + ph) * 0.12 * position.y;\n transformed.x += sw; transformed.z += sw * 0.6;');
};
function makeFlowers(list) {
  const m = new THREE.InstancedMesh(FLOWER_GEO, FLOWER_MAT, list.length), d = new THREE.Object3D(), cols = [0xff6b9d, 0xffffff, 0x74c0fc, 0xb197fc, 0xff922b];
  list.forEach(([x, z, r], i) => { d.position.set(x, 0, z); d.scale.setScalar(0.9 + r * 0.6); d.updateMatrix(); m.setMatrixAt(i, d.matrix); m.setColorAt(i, _c.set(cols[(r * 97 | 0) % 5])); });
  m.instanceColor.needsUpdate = true; m.receiveShadow = true; m.computeBoundingSphere();
  return m;
}
