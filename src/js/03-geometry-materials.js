// ============================================================
//  SHARED GEOMETRY, MATERIALS, MERGE HELPER
// ============================================================
const GEO = {
  sph: new THREE.SphereGeometry(1, 18, 12),
  box: new THREE.BoxGeometry(1, 1, 1),
  cyl: new THREE.CylinderGeometry(1, 1, 1, 14),
  cone: new THREE.ConeGeometry(1, 1, 12),
  cap: new THREE.CapsuleGeometry(1, 1, 4, 10),
  hemi: new THREE.SphereGeometry(1, 18, 9, 0, TAU, 0, Math.PI / 2),
  tor: new THREE.TorusGeometry(1, 0.25, 8, 16),
  pyr: new THREE.ConeGeometry(1, 1, 4).rotateY(Math.PI / 4),
  plane: new THREE.PlaneGeometry(1, 1),
};
GEO.lump = (() => { const g = new THREE.SphereGeometry(1, 7, 5), p = g.attributes.position;   // low-poly rock, 56 triangles, pushed in and out by position so the seam stays closed
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = 0.86 + 0.2 * Math.sin(x * 3.1 + y * 2.3) * Math.cos(z * 2.7 - x * 1.3); p.setXYZ(i, x * k, y * k, z * k); }
  g.computeVertexNormals(); return g; })();
const mat = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: o.rough ?? 0.3, metalness: o.metal ?? 0, envMapIntensity: o.env ?? 0.6 });
const MAT = { static: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.5, envMapIntensity: 0.5 }) };
function mk(geo, material, x, y, z, sx, sy = sx, sz = sx) {
  const m = new THREE.Mesh(geo, material);
  m.position.set(x, y, z); m.scale.set(sx, sy, sz); m.castShadow = true;
  return m;
}
function matsOf() { const list = []; return [list, (color, o) => { const m = mat(color, o); list.push(m); return m; }]; }
function glow(mats, hex, k) { for (const m of mats) { m.emissive.setHex(hex); m.emissiveIntensity = k; } }

// Bakes a list of parts into one geometry: a part is either a shared geometry plus a transform and a colour, or a geometry that already carries its colours.
function bakeParts(parts) {
  let nv = 0, ni = 0;
  for (const p of parts) { nv += p.geo.attributes.position.count; ni += p.geo.index.count; }
  const pos = new Float32Array(nv * 3), nor = new Float32Array(nv * 3), col = new Float32Array(nv * 3);
  const idx = new (nv > 65535 ? Uint32Array : Uint16Array)(ni);
  let vo = 0, io = 0;
  for (const p of parts) {
    const g = p.geo, sp = g.attributes.position.array, sn = g.attributes.normal.array, n = g.attributes.position.count, ia = g.index.array, o = vo * 3;
    if (p.m) {   // transform straight into the merged arrays: no clone, no second copy
      const e = p.m.elements, nm = _n3.getNormalMatrix(p.m).elements;
      for (let i = 0; i < n; i++) {
        const k = i * 3, x = sp[k], y = sp[k + 1], z = sp[k + 2], a = sn[k], b = sn[k + 1], c = sn[k + 2];
        pos[o + k] = e[0] * x + e[4] * y + e[8] * z + e[12]; pos[o + k + 1] = e[1] * x + e[5] * y + e[9] * z + e[13]; pos[o + k + 2] = e[2] * x + e[6] * y + e[10] * z + e[14];
        const nx = nm[0] * a + nm[3] * b + nm[6] * c, ny = nm[1] * a + nm[4] * b + nm[7] * c, nz = nm[2] * a + nm[5] * b + nm[8] * c, l = Math.hypot(nx, ny, nz) || 1;
        nor[o + k] = nx / l; nor[o + k + 1] = ny / l; nor[o + k + 2] = nz / l;
        col[o + k] = p.r; col[o + k + 1] = p.g; col[o + k + 2] = p.b;
      }
    } else { pos.set(sp, o); nor.set(sn, o); col.set(g.attributes.color.array, o); }
    for (let i = 0; i < ia.length; i++) idx[io + i] = ia[i] + vo;
    vo += n; io += ia.length;
  }
  const out = new THREE.BufferGeometry();
  out.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  out.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
  out.setAttribute('color', new THREE.BufferAttribute(col, 3));
  out.setIndex(new THREE.BufferAttribute(idx, 1));
  return out;
}

// Collects coloured primitives and bakes them into one mesh (one draw call per screen for all static props).
const _m4 = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _p = new THREE.Vector3(), _s = new THREE.Vector3(), _c = new THREE.Color(), _n3 = new THREE.Matrix3(), _bb = new THREE.Box3(), _v = new THREE.Vector3();
class Builder {
  constructor() { this.parts = []; }
  // The part is kept as (shared geometry + transform + colour) and baked once, at geometry()/buildChunks() time.
  add(geo, color, x, y, z, sx, sy = sx, sz = sx, ry = 0, rx = 0, rz = 0) {
    _q.setFromEuler(_e.set(rx, ry, rz));
    _c.set(color);
    this.parts.push({ geo, m: new THREE.Matrix4().compose(_p.set(x, y, z), _q, _s.set(sx, sy, sz)), r: _c.r, g: _c.g, b: _c.b });
    return this;
  }
  raw(g) { this.parts.push({ geo: g }); return this; }   // geometry that already carries its own vertex colours
  geometry() { return bakeParts(this.parts); }
  // One mesh per block of tiles, so the close camera (and the shadow pass) culls what it cannot see.
  buildChunks(size, material = MAT.static) {
    const cells = new Map();
    for (const p of this.parts) {
      if (!p.geo.boundingBox) p.geo.computeBoundingBox();
      const bb = p.geo.boundingBox;
      if (p.m) {   // bounding box of the transformed box: enough to pick the block, and far cheaper than baking the part first
        _bb.makeEmpty();
        for (let i = 0; i < 8; i++) _bb.expandByPoint(_v.set(i & 1 ? bb.max.x : bb.min.x, i & 2 ? bb.max.y : bb.min.y, i & 4 ? bb.max.z : bb.min.z).applyMatrix4(p.m));
      } else _bb.copy(bb);
      const k = Math.floor(_bb.getCenter(_p).x / size) + ',' + Math.floor(_bb.getCenter(_p).z / size);
      if (!cells.has(k)) cells.set(k, []);
      cells.get(k).push(p);
    }
    const grp = new THREE.Group();
    for (const list of cells.values()) { const m = new THREE.Mesh(bakeParts(list), material); m.castShadow = m.receiveShadow = true; grp.add(m); }
    return grp;
  }
  build(material = MAT.static) { const m = new THREE.Mesh(this.geometry(), material); m.castShadow = m.receiveShadow = true; return m; }
}

// Enemy parts: each rigid piece is one vertex-coloured mesh, and the merged geometry is built once and shared by every instance.
const PART_GEOS = new Map();
function partGeo(key, build) { let g = PART_GEOS.get(key); if (!g) { g = build().geometry(); PART_GEOS.set(key, g); } return g; }
function piece(geo, material, x = 0, y = 0, z = 0) { const m = new THREE.Mesh(geo, material); m.position.set(x, y, z); m.castShadow = true; return m; }
const enemyMat = (o = {}) => new THREE.MeshStandardMaterial({ vertexColors: true, roughness: o.rough ?? 0.3, metalness: o.metal ?? 0, transparent: !!o.opacity, opacity: o.opacity ?? 1, envMapIntensity: 0.6 });
function fanGeo(pts, tris) {   // flat two-sided membrane: every triangle gets its own vertices and both windings
  const pos = [], idx = [];
  for (const t of tris) for (const w of [t, [t[0], t[2], t[1]]]) for (const i of w) { pos.push(pts[i][0], pts[i][1], pts[i][2]); idx.push(idx.length); }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx); g.computeVertexNormals();
  return g;
}


